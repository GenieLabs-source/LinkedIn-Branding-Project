import { generate, generateJson } from "../router";
import { searchMultiple } from "../tavily";
import type {
  VoiceProfile,
  ContentPillar,
  CalendarBrief,
  PostingDay,
  PostFormat,
  ResearchResult,
} from "@/types";
import type { AggregatedCompetitorIntel } from "./competition-research";

// ---------------------------------------------------------------------------
// Strategy Agent — Layer 2 (multi-phase continuous process)
//
// Phase A: Voice Profiling
// Phase B: Positioning & Bucket Assignment
// Phase C: Tavily Research
// Phase D: Analysis & Validation
// Phase E: Smart Calendar Generation
// ---------------------------------------------------------------------------

// ========================= PHASE A: VOICE PROFILING =========================

const VOICE_SYSTEM = `You are an expert linguist analyzing a person's writing style on LinkedIn.
Examine their posts carefully and extract precise patterns — not generic descriptions.
Return valid JSON only.`;

function buildVoicePrompt(
  posts: string[],
  profileAbout: string
): string {
  const samples = posts
    .map((p, i) => `--- Post ${i + 1} ---\n${p}`)
    .join("\n\n");

  return `Analyze these LinkedIn posts and the author's About section to build a precise voice profile.

ABOUT SECTION:
${profileAbout || "Not provided"}

WRITING SAMPLES:
${samples || "No posts available — infer from About section only"}

Return JSON:
{
  "tone": "e.g., direct and data-driven, conversational yet authoritative",
  "sentence_length": "e.g., short punchy sentences, mostly under 15 words",
  "vocabulary_level": "e.g., business casual, avoids jargon, uses founder-speak",
  "signature_phrases": ["phrases they repeat or are characteristic of their style"],
  "opening_style": "e.g., starts with a bold claim or number, never asks a question first",
  "cta_style": "e.g., ends with a direct question, uses 'What would you do?' pattern",
  "emoji_usage": "e.g., never uses emojis / uses sparingly for bullet points / heavy emoji user",
  "formatting_patterns": ["e.g., uses line breaks after every sentence", "bullet lists with →"],
  "banned_words": ["words they never use or that would sound off-brand"],
  "word_count_range": { "min": 140, "max": 200 },
  "sample_hooks": ["3-5 examples of opening lines that match their style"]
}

Be specific. "Professional tone" is useless. "Direct, metrics-first, addresses reader as 'you', drops contractions" is useful.`;
}

export async function buildVoiceProfile(
  userPosts: string[],
  profileAbout: string
): Promise<VoiceProfile> {
  return generateJson<VoiceProfile>({
    task: "voice-profiling",
    system: VOICE_SYSTEM,
    prompt: buildVoicePrompt(userPosts, profileAbout),
  });
}

// ========================= PHASE B: POSITIONING & BUCKETS =========================

const POSITIONING_SYSTEM = `You are a senior LinkedIn brand strategist.
Given a user's profile, their goal, and competitor intelligence, define their unique content positioning and initial content buckets.
Return valid JSON only.`;

interface PositioningResult {
  positioning_statement: string;
  differentiation: string;
  content_buckets: Array<{
    name: string;
    description: string;
    why: string;
    search_queries: string[];
  }>;
}

function buildPositioningPrompt(
  userProfile: Record<string, unknown>,
  goal: string,
  competitorIntel: AggregatedCompetitorIntel
): string {
  return `Define content positioning and buckets for this LinkedIn creator.

USER PROFILE:
Name: ${userProfile.full_name || "Unknown"}
Headline: ${userProfile.headline || "N/A"}
About: ${userProfile.summary || "N/A"}
Industry: ${userProfile.industry || "N/A"}

GOAL: "${goal}"

COMPETITOR INTELLIGENCE:
- Common pillars everyone covers: ${JSON.stringify(competitorIntel.common_pillars)}
- Content gaps NO competitor covers: ${JSON.stringify(competitorIntel.all_content_gaps)}
- Unique opportunities: ${JSON.stringify(competitorIntel.unique_opportunities)}

Return JSON:
{
  "positioning_statement": "One sentence — what this person should be known for on LinkedIn",
  "differentiation": "The ONE thing that makes their content different from competitors",
  "content_buckets": [
    {
      "name": "Bucket name (e.g., CAC War Stories)",
      "description": "What this bucket covers",
      "why": "Why this serves their positioning + exploits a competitor gap",
      "search_queries": ["2 Tavily search queries to find trending content for this bucket"]
    }
  ]
}

Create exactly 4 content buckets. Each bucket should:
1. Align with the user's goal and expertise
2. Exploit a gap in competitor coverage
3. Include 2 specific search queries for finding real trending content
Total: 8 search queries across 4 buckets.`;
}

export async function definePositioning(
  userProfile: Record<string, unknown>,
  goal: string,
  competitorIntel: AggregatedCompetitorIntel
): Promise<PositioningResult> {
  return generateJson<PositioningResult>({
    task: "strategy",
    system: POSITIONING_SYSTEM,
    prompt: buildPositioningPrompt(userProfile, goal, competitorIntel),
  });
}

// ========================= PHASE C: TAVILY RESEARCH =========================

export async function runResearch(
  searchQueries: string[]
): Promise<ResearchResult[]> {
  const rawResults = await searchMultiple(searchQueries, 5);

  return rawResults.map((r) => ({
    title: r.title,
    url: r.url,
    content: r.content,
    score: r.score,
    bucket: "",
    key_stats: [],
    published_date: r.published_date,
  }));
}

// ========================= PHASE D: ANALYSIS & VALIDATION =========================

const ANALYSIS_SYSTEM = `You are a content strategist validating content buckets against real trending data.
Cross-reference research results with competitor gaps to produce data-validated content buckets.
Return valid JSON only.`;

interface ValidatedBuckets {
  content_pillars: ContentPillar[];
  enriched_research: ResearchResult[];
}

function buildAnalysisPrompt(
  buckets: PositioningResult["content_buckets"],
  research: ResearchResult[],
  competitorIntel: AggregatedCompetitorIntel
): string {
  return `Validate and refine these content buckets against real research data.

INITIAL BUCKETS:
${JSON.stringify(buckets, null, 2)}

RESEARCH RESULTS (${research.length} articles found):
${research.map((r) => `- "${r.title}" (score: ${r.score}) — ${r.content.slice(0, 200)}`).join("\n")}

COMPETITOR GAPS TO EXPLOIT:
${JSON.stringify(competitorIntel.all_content_gaps)}

Return JSON:
{
  "content_pillars": [
    {
      "name": "Final bucket name",
      "description": "What this pillar covers — now backed by real data",
      "why": "Why this works — reference specific research findings",
      "example_topics": ["5 specific post topics backed by research"],
      "content_ratio": "e.g., 30%",
      "color": "#hex color for UI display"
    }
  ],
  "enriched_research": [
    {
      "title": "Article title",
      "url": "source URL",
      "content": "Key excerpt (max 200 chars)",
      "score": 0.8,
      "bucket": "Which bucket this supports",
      "key_stats": ["Specific numbers, stats, or data points extracted"],
      "published_date": "date if available"
    }
  ]
}

Rules:
- Keep 4 pillars, but adjust names/descriptions based on what the research actually found
- Each pillar must be backed by at least 2 research results
- Extract specific stats/numbers from research — these become post ammunition
- Assign colors: use distinct, dark-theme-friendly colors`;
}

export async function validateBuckets(
  buckets: PositioningResult["content_buckets"],
  research: ResearchResult[],
  competitorIntel: AggregatedCompetitorIntel
): Promise<ValidatedBuckets> {
  return generateJson<ValidatedBuckets>({
    task: "strategy",
    system: ANALYSIS_SYSTEM,
    prompt: buildAnalysisPrompt(buckets, research, competitorIntel),
  });
}

// ========================= PHASE E: SMART CALENDAR =========================

const CALENDAR_SYSTEM = `You are a LinkedIn content calendar strategist.
Generate a weekly content calendar where EVERY format choice is backed by data.
Return valid JSON only.`;

interface CalendarWeek {
  entries: Array<{
    day: string;
    format: PostFormat;
    format_rationale: string;
    brief: CalendarBrief;
    research_sources: Array<{ title: string; url: string; relevance: string }>;
  }>;
}

function buildCalendarPrompt(
  pillars: ContentPillar[],
  research: ResearchResult[],
  voiceProfile: VoiceProfile,
  postingSchedule: PostingDay[],
  competitorFormatPerf: AggregatedCompetitorIntel["avg_format_performance"]
): string {
  const enabledDays = postingSchedule.filter((d) => d.enabled);

  return `Generate a week of LinkedIn content, one post per enabled day.

CONTENT PILLARS:
${JSON.stringify(pillars, null, 2)}

RESEARCH PACK (${research.length} sources):
${research.slice(0, 20).map((r) => `- [${r.bucket}] "${r.title}" — Stats: ${r.key_stats.join(", ") || "none extracted"}`).join("\n")}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Word count: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max}
- Opening style: ${voiceProfile.opening_style}
- CTA style: ${voiceProfile.cta_style}

POSTING SCHEDULE (user-enabled days only):
${enabledDays.map((d) => `- ${d.day}: ${d.time}`).join("\n")}

COMPETITOR FORMAT PERFORMANCE (what works in this niche):
- Text posts: ${competitorFormatPerf.text.percentage}% of content, avg engagement ${competitorFormatPerf.text.avg_engagement}
- Image posts: ${competitorFormatPerf.image.percentage}%, avg ${competitorFormatPerf.image.avg_engagement}
- Carousels: ${competitorFormatPerf.carousel.percentage}%, avg ${competitorFormatPerf.carousel.avg_engagement}
- Reels: ${competitorFormatPerf.reel.percentage}%, avg ${competitorFormatPerf.reel.avg_engagement}
- Articles: ${competitorFormatPerf.article.percentage}%, avg ${competitorFormatPerf.article.avg_engagement}

Return JSON:
{
  "entries": [
    {
      "day": "monday",
      "format": "text",
      "format_rationale": "Text posts get 2.1x engagement in B2B SaaS — best for Monday thought leadership",
      "brief": {
        "topic": "Specific post topic backed by research",
        "pillar": "Which content pillar",
        "angle": "The unique angle or hook approach",
        "target_emotion": "curiosity/frustration/surprise/validation",
        "hook_direction": "Start with a contrarian stat about X",
        "key_data_points": ["Specific stat from research to include"]
      },
      "research_sources": [
        { "title": "Source article", "url": "https://...", "relevance": "Provides the core stat" }
      ]
    }
  ]
}

Rules:
- ONLY create entries for enabled days (${enabledDays.length} days)
- Each entry MUST have at least 1 research_source with a real URL
- format_rationale must reference competitor data or industry benchmarks
- Vary formats across the week — don't do all text
- Distribute pillars evenly across the week
- Match hook_direction to the voice profile's opening_style`;
}

export async function generateCalendar(
  pillars: ContentPillar[],
  research: ResearchResult[],
  voiceProfile: VoiceProfile,
  postingSchedule: PostingDay[],
  competitorFormatPerf: AggregatedCompetitorIntel["avg_format_performance"]
): Promise<CalendarWeek> {
  return generateJson<CalendarWeek>({
    task: "strategy",
    system: CALENDAR_SYSTEM,
    prompt: buildCalendarPrompt(
      pillars,
      research,
      voiceProfile,
      postingSchedule,
      competitorFormatPerf
    ),
  });
}

// ========================= ORCHESTRATOR =========================

export interface StrategyAgentInput {
  userProfile: Record<string, unknown>;
  userPosts: string[];
  goal: string;
  competitorIntel: AggregatedCompetitorIntel;
  postingSchedule: PostingDay[];
}

export interface StrategyAgentOutput {
  voiceProfile: VoiceProfile;
  positioning: PositioningResult;
  pillars: ContentPillar[];
  research: ResearchResult[];
  calendar: CalendarWeek;
}

export async function runStrategyAgent(
  input: StrategyAgentInput
): Promise<StrategyAgentOutput> {
  // Phase A: Build voice profile
  const voiceProfile = await buildVoiceProfile(
    input.userPosts,
    (input.userProfile.summary as string) || ""
  );

  // Phase B: Define positioning and initial buckets
  const positioning = await definePositioning(
    input.userProfile,
    input.goal,
    input.competitorIntel
  );

  // Phase C: Run Tavily research across all bucket queries
  const searchQueries = positioning.content_buckets.flatMap(
    (b) => b.search_queries
  );
  const rawResearch = await runResearch(searchQueries);

  // Phase D: Validate buckets against real data
  const validated = await validateBuckets(
    positioning.content_buckets,
    rawResearch,
    input.competitorIntel
  );

  // Phase E: Generate smart calendar
  const calendar = await generateCalendar(
    validated.content_pillars,
    validated.enriched_research,
    voiceProfile,
    input.postingSchedule,
    input.competitorIntel.avg_format_performance
  );

  return {
    voiceProfile,
    positioning,
    pillars: validated.content_pillars,
    research: validated.enriched_research,
    calendar,
  };
}
