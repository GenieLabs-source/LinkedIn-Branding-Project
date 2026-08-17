import { generate, generateJson } from "../router";
import type {
  VoiceProfile,
  PostFormat,
  CalendarBrief,
  ResearchSource,
  ScoreEntry,
} from "@/types";

// ---------------------------------------------------------------------------
// Writer Agent — Layer 3a
//
// Micro-steps:
//   1. Take brief from content calendar + matched research
//   2. Load voice_profile + writing rules
//   3. Write draft matching the assigned format
//   4. For image/reel/carousel: generate media description
//   5. Return draft for scoring
// ---------------------------------------------------------------------------

const WRITER_SYSTEM = `You are an expert LinkedIn ghostwriter.
You write posts that feel authentic to the author's voice, stop the scroll, and serve their positioning.

Your job is to produce content that sounds EXACTLY like the author wrote it — not generic LinkedIn advice.

Return valid JSON only. No markdown wrapping.`;

function buildWriterPrompt(
  brief: CalendarBrief,
  voiceProfile: VoiceProfile,
  researchSources: ResearchSource[],
  format: PostFormat,
  previousFeedback?: string
): string {
  const researchContext = researchSources.length > 0
    ? researchSources.map((r) => `- "${r.title}" (${r.url}): ${r.relevance}`).join("\n")
    : "No specific research sources — write from general knowledge";

  const feedbackSection = previousFeedback
    ? `\n\nPREVIOUS SCORE FEEDBACK (address these issues):\n${previousFeedback}`
    : "";

  const formatInstructions: Record<PostFormat, string> = {
    text: `Text post: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max} words. Pure text, no images needed.`,
    image: `Image post: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max} words + an image_description for AI generation. The image should be the scroll-stopper.`,
    carousel: `Carousel: Write 5-7 slides. Slide 1 = cover hook, slides 2-6 = content, last slide = CTA. Each slide: headline (max 8 words) + body (max 30 words).`,
    reel: `Reel script: 30-60 second video script. Opening hook (3 seconds), body (show don't tell), closing CTA. Include visual direction notes.`,
    article: `Article: 800-1500 words. Title, subtitle, 3-5 sections with headers. More depth than a post, structured for reading.`,
    poll: `Poll: Write a engaging question with 4 options. Include a short text post above the poll for context.`,
  };

  return `Write a LinkedIn ${format} post.

BRIEF:
- Topic: ${brief.topic}
- Pillar: ${brief.pillar}
- Angle: ${brief.angle}
- Target Emotion: ${brief.target_emotion}
- Hook Direction: ${brief.hook_direction}
- Key Data Points: ${brief.key_data_points.join(", ")}

VOICE PROFILE (match this exactly):
- Tone: ${voiceProfile.tone}
- Opening style: ${voiceProfile.opening_style}
- CTA style: ${voiceProfile.cta_style}
- Sentence length: ${voiceProfile.sentence_length}
- Formatting: ${voiceProfile.formatting_patterns.join(", ")}
- Emoji usage: ${voiceProfile.emoji_usage}
- Banned words: ${voiceProfile.banned_words.join(", ")}
- Sample hooks for reference: ${voiceProfile.sample_hooks.join(" | ")}

FORMAT: ${formatInstructions[format]}

RESEARCH BACKING:
${researchContext}
${feedbackSection}

Return JSON:
{
  "hook": "The scroll-stopping opening (first 2 lines before 'see more')",
  "body": "Full post content including the hook",
  "image_description": "AI image prompt if format requires visual, null otherwise",
  "carousel_slides": null,
  "reel_script": null,
  "hashtags": ["3-5 relevant hashtags"],
  "estimated_read_time": "30 seconds"
}

For carousel format, use:
"carousel_slides": [{ "headline": "...", "body": "..." }]

For reel format, use:
"reel_script": { "hook": "...", "body": "...", "cta": "...", "visual_notes": "..." }`;
}

export interface WriterOutput {
  hook: string;
  body: string;
  image_description: string | null;
  carousel_slides: Array<{ headline: string; body: string }> | null;
  reel_script: {
    hook: string;
    body: string;
    cta: string;
    visual_notes: string;
  } | null;
  hashtags: string[];
  estimated_read_time: string;
}

export async function writeDraft(
  brief: CalendarBrief,
  voiceProfile: VoiceProfile,
  researchSources: ResearchSource[],
  format: PostFormat,
  previousFeedback?: string
): Promise<WriterOutput> {
  return generateJson<WriterOutput>({
    task: "writing",
    system: WRITER_SYSTEM,
    prompt: buildWriterPrompt(
      brief,
      voiceProfile,
      researchSources,
      format,
      previousFeedback
    ),
  });
}

// ---------------------------------------------------------------------------
// Scorer Agent — Layer 3b
//
// Micro-steps:
//   1. Receive draft from Writer
//   2. Score 1-10 on multiple criteria
//   3. Check voice match against voice_profile
//   4. Check audience fit
//   5. Red flag scan
//   6. Return score + rewrite instructions
// ---------------------------------------------------------------------------

const SCORER_SYSTEM = `You are a LinkedIn content quality assessor.
Score posts strictly — most drafts should score 4-6. Only truly excellent posts score 7+.

You evaluate against the author's specific voice profile and target audience.
A post that's well-written but doesn't sound like the author or serve their positioning gets a low score.

Return valid JSON only.`;

function buildScorerPrompt(
  draft: WriterOutput,
  voiceProfile: VoiceProfile,
  brief: CalendarBrief,
  format: PostFormat
): string {
  return `Score this LinkedIn ${format} post draft.

DRAFT:
${draft.body}

HOOK: "${draft.hook}"

VOICE PROFILE TO MATCH:
- Tone: ${voiceProfile.tone}
- Opening style: ${voiceProfile.opening_style}
- Sentence length: ${voiceProfile.sentence_length}
- Banned words: ${voiceProfile.banned_words.join(", ")}
- Word count range: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max}

INTENDED BRIEF:
- Topic: ${brief.topic}
- Angle: ${brief.angle}
- Target emotion: ${brief.target_emotion}
- Key data points to include: ${brief.key_data_points.join(", ")}

FORMAT: ${format}

Score each criterion 1-10 and return JSON:
{
  "hook_strength": { "score": 7, "reason": "..." },
  "strategy_alignment": { "score": 8, "reason": "..." },
  "readability": { "score": 9, "reason": "..." },
  "engagement_potential": { "score": 6, "reason": "..." },
  "authenticity": { "score": 7, "reason": "..." },
  "voice_match": { "score": 8, "reason": "Does it sound like the author based on the voice profile?" },
  "overall": 7.5,
  "improvements": ["Specific, actionable improvement 1", "..."],
  "rewrite_instructions": "If overall < 7: specific instructions for the Writer to fix. null if >= 7.",
  "rewritten_version": null
}

RED FLAGS (auto-score overall ≤ 5):
- Uses banned words from voice profile
- Generic LinkedIn advice ("engagement is key", "thought leadership matters")
- Doesn't include any specific data points from the brief
- Opening doesn't match the voice profile's opening style
- Wrong format (e.g., 500 words for a text post that should be 140-180)

SCORING GUIDE:
- 1-3: Off-topic, wrong voice, or generic
- 4-5: Right direction but missing key elements
- 6: Close but needs refinement
- 7-8: Good — ready for review
- 9-10: Exceptional — rare`;
}

export interface ScorerOutput {
  hook_strength: { score: number; reason: string };
  strategy_alignment: { score: number; reason: string };
  readability: { score: number; reason: string };
  engagement_potential: { score: number; reason: string };
  authenticity: { score: number; reason: string };
  voice_match: { score: number; reason: string };
  overall: number;
  improvements: string[];
  rewrite_instructions: string | null;
  rewritten_version: string | null;
}

export async function scoreDraft(
  draft: WriterOutput,
  voiceProfile: VoiceProfile,
  brief: CalendarBrief,
  format: PostFormat
): Promise<ScorerOutput> {
  return generateJson<ScorerOutput>({
    task: "scoring",
    system: SCORER_SYSTEM,
    prompt: buildScorerPrompt(draft, voiceProfile, brief, format),
  });
}

// ---------------------------------------------------------------------------
// Write-Score Loop Orchestrator
//
// Loops Writer ↔ Scorer up to maxRounds times.
// Stops when score >= threshold or maxRounds reached.
// ---------------------------------------------------------------------------

export interface WriteScoreResult {
  finalDraft: WriterOutput;
  finalScore: ScorerOutput;
  scoreHistory: ScoreEntry[];
  rounds: number;
  approved: boolean;
}

export async function writeAndScore(
  brief: CalendarBrief,
  voiceProfile: VoiceProfile,
  researchSources: ResearchSource[],
  format: PostFormat,
  threshold = 7,
  maxRounds = 3
): Promise<WriteScoreResult> {
  const scoreHistory: ScoreEntry[] = [];
  let draft: WriterOutput | null = null;
  let score: ScorerOutput | null = null;
  let feedback: string | undefined;

  for (let round = 1; round <= maxRounds; round++) {
    // Write (or rewrite with feedback)
    draft = await writeDraft(
      brief,
      voiceProfile,
      researchSources,
      format,
      feedback
    );

    // Score
    score = await scoreDraft(draft, voiceProfile, brief, format);

    scoreHistory.push({
      score: score.overall,
      feedback: score.improvements.join("; "),
      model: round === 1 ? "claude-sonnet-4" : "claude-sonnet-4-rewrite",
      round,
      timestamp: new Date().toISOString(),
    });

    // Check if approved
    if (score.overall >= threshold) {
      return {
        finalDraft: draft,
        finalScore: score,
        scoreHistory,
        rounds: round,
        approved: true,
      };
    }

    // Prepare feedback for next round
    feedback = score.rewrite_instructions || score.improvements.join("\n");
  }

  // Max rounds reached — return best attempt
  return {
    finalDraft: draft!,
    finalScore: score!,
    scoreHistory,
    rounds: maxRounds,
    approved: score!.overall >= threshold,
  };
}
