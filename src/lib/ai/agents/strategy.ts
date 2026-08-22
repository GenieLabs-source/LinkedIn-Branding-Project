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

export interface PositioningResult {
  positioning_statement: string;
  tagline: string;
  target_audience: {
    primary: string;
    pain_points: string[];
  };
  differentiation: string;
  content_mix: Record<string, string>;
  manual_actions: string[];
  automated_actions: string[];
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
  "tagline": "A punchy LinkedIn headline suggestion (under 120 chars)",
  "target_audience": {
    "primary": "Who their content is for — be specific (role, industry, stage)",
    "pain_points": ["3-5 specific pain points of their target audience"]
  },
  "differentiation": "The ONE thing that makes their content different from competitors",
  "content_mix": {
    "thought_leadership": "30%",
    "how_to": "25%",
    "case_studies": "20%",
    "industry_news": "15%",
    "personal_stories": "10%"
  },
  "manual_actions": ["3-5 things the user should do themselves, e.g., Update LinkedIn headline to..., Engage with 5 posts daily in your niche"],
  "automated_actions": ["3-5 things ContentEngine will automate, e.g., Generate 5 posts/week matching your voice, Research trending topics in your niche weekly"],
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
Total: 8 search queries across 4 buckets.
Make content_mix categories specific to this person's niche — not generic.`;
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

// ========================= NEW INTERFACES (D2/D3/D4) =========================

export interface BrandIdentity {
  color_palette: { primary: string; secondary: string; accent: string; background: string };
  typography: { headline_font: string; body_font: string; rationale: string };
  visual_style: string;
  visual_rationale: string;
  carousel_guidelines: string;
  profile_direction: string;
}

export interface AntiPlaybook {
  topics_to_avoid: Array<{ topic: string; reason: string; alternative: string }>;
  formats_to_avoid: Array<{ format: string; reason: string }>;
  tactics_to_avoid: Array<{ tactic: string; reason: string }>;
  tone_guardrails: string[];
}

export interface ContentPsychology {
  primary_emotion: string;
  emotional_rotation: Array<{ emotion: string; when_to_use: string; example_hook: string }>;
  trust_sequence: Array<{ stage: string; content_type: string; goal: string }>;
  approved_triggers: Array<{ trigger: string; how_to_use: string; example: string }>;
  polarization_level: string;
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

// ========================= PHASE D2: BRAND IDENTITY SYSTEM =========================

const BRAND_IDENTITY_SYSTEM = `You are a brand identity designer specializing in LinkedIn personal brands.
Given a creator's positioning, voice profile, and content pillars, generate a complete visual brand identity system.
Return valid JSON only.`;

function buildBrandIdentityPrompt(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): string {
  const marketContext = marketIntel
    ? `\nMARKET INTELLIGENCE:
- Audience Portrait: ${JSON.stringify(marketIntel.audience_portrait || "Not available")}
- Market Gaps: ${JSON.stringify(marketIntel.market_gaps || "Not available")}
- Trend Radar: ${JSON.stringify(marketIntel.trend_radar || "Not available")}`
    : "";

  const userContext = userIntel
    ? `\nUSER INTELLIGENCE:
- Credibility Signals: ${JSON.stringify(userIntel.credibility || "Not available")}
- Positioning Gaps: ${JSON.stringify(userIntel.positioning_gaps || "Not available")}`
    : "";

  return `Design a complete brand identity system for this LinkedIn creator.

POSITIONING:
- Statement: ${positioning.positioning_statement}
- Tagline: ${positioning.tagline}
- Target Audience: ${positioning.target_audience.primary}
- Differentiation: ${positioning.differentiation}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Vocabulary Level: ${voiceProfile.vocabulary_level}
- Emoji Usage: ${voiceProfile.emoji_usage}

CONTENT PILLARS:
${pillars.map((p) => `- ${p.name}: ${p.description}`).join("\n")}
${marketContext}${userContext}

Return JSON:
{
  "color_palette": {
    "primary": "#hex — the dominant brand color, should reflect positioning and tone",
    "secondary": "#hex — complementary color for contrast and hierarchy",
    "accent": "#hex — used for CTAs, highlights, and emphasis",
    "background": "#hex — base background for branded assets"
  },
  "typography": {
    "headline_font": "Font name for headlines (Google Fonts or system fonts)",
    "body_font": "Font name for body text",
    "rationale": "Why these fonts match this brand's personality"
  },
  "visual_style": "e.g., minimalist, bold, data-heavy, lifestyle, editorial",
  "visual_rationale": "Why this visual style fits their positioning and audience",
  "carousel_guidelines": "Specific guidelines for carousel/image posts — layout structure, text density, slide count recommendations, visual hierarchy",
  "profile_direction": "Recommendations for profile photo style and LinkedIn banner — what to show, what mood to convey, any text or branding to include"
}

Rules:
- Colors must be accessible (sufficient contrast ratios)
- Visual style must align with the voice tone — a data-driven voice needs clean, structured visuals
- Carousel guidelines should be actionable, not generic
- Profile direction should differentiate from competitors in the same niche`;
}

export async function generateBrandIdentity(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): Promise<BrandIdentity> {
  return generateJson<BrandIdentity>({
    task: "strategy",
    system: BRAND_IDENTITY_SYSTEM,
    prompt: buildBrandIdentityPrompt(positioning, voiceProfile, pillars, marketIntel, userIntel),
  });
}

// ========================= PHASE D3: ANTI-PLAYBOOK / GUARDRAILS =========================

const ANTI_PLAYBOOK_SYSTEM = `You are a LinkedIn content strategist specializing in brand protection and strategic guardrails.
Given a creator's positioning, competitors, and content pillars, define what they should NOT do.
This is as important as what they should do — it prevents brand dilution and wasted effort.
Return valid JSON only.`;

function buildAntiPlaybookPrompt(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  competitorIntel: AggregatedCompetitorIntel,
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): string {
  const marketContext = marketIntel
    ? `\nMARKET INTELLIGENCE:
- Audience Portrait: ${JSON.stringify(marketIntel.audience_portrait || "Not available")}
- Market Gaps: ${JSON.stringify(marketIntel.market_gaps || "Not available")}
- Trend Radar: ${JSON.stringify(marketIntel.trend_radar || "Not available")}`
    : "";

  const userContext = userIntel
    ? `\nUSER INTELLIGENCE:
- Credibility Signals: ${JSON.stringify(userIntel.credibility || "Not available")}
- Positioning Gaps: ${JSON.stringify(userIntel.positioning_gaps || "Not available")}`
    : "";

  return `Define the anti-playbook — what this LinkedIn creator should NOT do.

POSITIONING:
- Statement: ${positioning.positioning_statement}
- Target Audience: ${positioning.target_audience.primary}
- Differentiation: ${positioning.differentiation}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Banned Words: ${voiceProfile.banned_words.join(", ")}

CONTENT PILLARS (what they SHOULD cover):
${pillars.map((p) => `- ${p.name}: ${p.description}`).join("\n")}

COMPETITOR LANDSCAPE:
- Common pillars everyone covers: ${JSON.stringify(competitorIntel.common_pillars)}
- What competitors do: ${JSON.stringify(competitorIntel.unique_opportunities)}
${marketContext}${userContext}

Return JSON:
{
  "topics_to_avoid": [
    {
      "topic": "Specific topic or theme to stay away from",
      "reason": "Why — e.g., oversaturated, owned by a competitor, off-brand, outside credibility zone",
      "alternative": "What to do instead that serves a similar purpose"
    }
  ],
  "formats_to_avoid": [
    {
      "format": "Specific content format",
      "reason": "Why — e.g., low ROI in this niche, doesn't match voice, audience doesn't engage with it"
    }
  ],
  "tactics_to_avoid": [
    {
      "tactic": "Specific tactic or technique",
      "reason": "Why — e.g., engagement bait, clichéd hook style, undermines credibility"
    }
  ],
  "tone_guardrails": [
    "Specific boundary for voice — e.g., 'Never use self-deprecating humor about expertise', 'Don't use corporate buzzwords like synergy/leverage/paradigm'"
  ]
}

Rules:
- Include 4-6 topics to avoid with specific alternatives
- Include 2-4 formats to avoid
- Include 4-6 tactics to avoid — be specific about hook styles, engagement patterns
- Include 4-6 tone guardrails
- Every "avoid" must have a clear, specific reason — not vague warnings
- Alternatives should be actionable and aligned with the positioning`;
}

export async function generateAntiPlaybook(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  competitorIntel: AggregatedCompetitorIntel,
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): Promise<AntiPlaybook> {
  return generateJson<AntiPlaybook>({
    task: "strategy",
    system: ANTI_PLAYBOOK_SYSTEM,
    prompt: buildAntiPlaybookPrompt(positioning, voiceProfile, pillars, competitorIntel, marketIntel, userIntel),
  });
}

// ========================= PHASE D4: CONTENT PSYCHOLOGY FRAMEWORK =========================

const CONTENT_PSYCHOLOGY_SYSTEM = `You are a content psychologist specializing in LinkedIn audience behavior and persuasion.
Given a creator's positioning, voice, and audience, define the emotional strategy that will drive engagement and trust.
Return valid JSON only.`;

function buildContentPsychologyPrompt(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): string {
  const marketContext = marketIntel
    ? `\nMARKET INTELLIGENCE:
- Audience Portrait: ${JSON.stringify(marketIntel.audience_portrait || "Not available")}
- Market Gaps: ${JSON.stringify(marketIntel.market_gaps || "Not available")}`
    : "";

  const userContext = userIntel
    ? `\nUSER INTELLIGENCE:
- Credibility Signals: ${JSON.stringify(userIntel.credibility || "Not available")}
- Positioning Gaps: ${JSON.stringify(userIntel.positioning_gaps || "Not available")}`
    : "";

  return `Define the content psychology framework for this LinkedIn creator.

POSITIONING:
- Statement: ${positioning.positioning_statement}
- Target Audience: ${positioning.target_audience.primary}
- Audience Pain Points: ${positioning.target_audience.pain_points.join(", ")}
- Differentiation: ${positioning.differentiation}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Opening Style: ${voiceProfile.opening_style}
- CTA Style: ${voiceProfile.cta_style}

CONTENT PILLARS:
${pillars.map((p) => `- ${p.name}: ${p.description}`).join("\n")}
${marketContext}${userContext}

Return JSON:
{
  "primary_emotion": "The dominant emotional register this creator should evoke — e.g., 'ambitious curiosity' or 'empowered clarity'. Be specific, not generic.",
  "emotional_rotation": [
    {
      "emotion": "e.g., inspire, educate, challenge, relate, provoke, validate",
      "when_to_use": "Which days, pillar types, or audience states this fits",
      "example_hook": "A specific hook line that evokes this emotion in their voice"
    }
  ],
  "trust_sequence": [
    {
      "stage": "e.g., Awareness, Trust, Authority, Conversion",
      "content_type": "What kind of content serves this stage",
      "goal": "What the reader should feel/do after consuming content at this stage"
    }
  ],
  "approved_triggers": [
    {
      "trigger": "e.g., social proof, scarcity, authority, reciprocity, curiosity gap",
      "how_to_use": "How this creator should deploy it authentically — not manipulatively",
      "example": "A specific content example using this trigger in their voice"
    }
  ],
  "polarization_level": "How controversial should their content be? e.g., 'Moderate — challenge assumptions but don't attack people. Take clear positions on methods, stay neutral on personalities.'"
}

Rules:
- emotional_rotation should have 4-6 emotions with clear rotation guidance
- trust_sequence should have 3-5 stages from stranger to advocate
- approved_triggers should have 4-6 triggers — each must include a guard against overuse
- polarization_level should be nuanced, not just "high/medium/low"
- Everything must align with the voice profile — a data-driven voice uses different triggers than a storyteller
- Primary emotion should be a compound phrase that captures the unique feel, not a single word`;
}

export async function generateContentPsychology(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): Promise<ContentPsychology> {
  return generateJson<ContentPsychology>({
    task: "strategy",
    system: CONTENT_PSYCHOLOGY_SYSTEM,
    prompt: buildContentPsychologyPrompt(positioning, voiceProfile, pillars, marketIntel, userIntel),
  });
}

// ========================= PHASE D5: PLATFORM-SPECIFIC PLAYBOOK =========================

export interface PlatformPlaybook {
  platforms: Array<{
    name: string;
    priority: "primary" | "secondary" | "experimental";
    content_adaptation: string;
    format_mix: Record<string, string>;
    posting_frequency: string;
    best_times: string;
    tone_adjustment: string;
    repurpose_strategy: string;
    growth_tactics: string[];
    metrics_to_track: string[];
  }>;
  cross_platform_strategy: string;
  repurpose_workflow: Array<{
    source_platform: string;
    target_platform: string;
    transformation: string;
  }>;
  platform_synergies: string[];
}

const PLATFORM_PLAYBOOK_SYSTEM = `You are a multi-platform content strategist specializing in adapting LinkedIn-first content for maximum reach across platforms.
Given a creator's positioning, voice, audience, and content pillars, create a platform-specific playbook.
Return valid JSON only.`;

function buildPlatformPlaybookPrompt(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  competitorIntel: AggregatedCompetitorIntel,
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): string {
  const marketContext = marketIntel
    ? `\nMARKET INTELLIGENCE:
- Audience Portrait: ${JSON.stringify(marketIntel.audience_portrait || "Not available")}
- Platform Distribution: ${JSON.stringify(marketIntel.market_gaps || "Not available")}`
    : "";

  const userContext = userIntel
    ? `\nUSER INTELLIGENCE:
- Credibility Signals: ${JSON.stringify(userIntel.credibility || "Not available")}`
    : "";

  return `Create a platform-specific content playbook for this creator. Their primary platform is LinkedIn.

POSITIONING:
- Statement: ${positioning.positioning_statement}
- Target Audience: ${positioning.target_audience.primary}
- Differentiation: ${positioning.differentiation}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Word Count Range: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max}
- Opening Style: ${voiceProfile.opening_style}
- CTA Style: ${voiceProfile.cta_style}

CONTENT PILLARS:
${pillars.map((p) => `- ${p.name}: ${p.description}`).join("\n")}

COMPETITOR PLATFORM USAGE:
- Common platforms: ${JSON.stringify(competitorIntel.common_pillars)}
- Content gaps: ${JSON.stringify(competitorIntel.all_content_gaps)}
${marketContext}${userContext}

Return JSON:
{
  "platforms": [
    {
      "name": "linkedin",
      "priority": "primary",
      "content_adaptation": "How content should be optimized specifically for LinkedIn — length, formatting, hashtag strategy",
      "format_mix": { "text_posts": "40%", "carousels": "25%", "images": "20%", "articles": "10%", "polls": "5%" },
      "posting_frequency": "e.g., 5x/week",
      "best_times": "Best days and times to post",
      "tone_adjustment": "How the voice profile maps to this platform",
      "repurpose_strategy": "How LinkedIn content feeds other platforms",
      "growth_tactics": ["3-5 specific tactics for growing on this platform"],
      "metrics_to_track": ["engagement_rate", "profile_views", "follower_growth"]
    },
    {
      "name": "twitter",
      "priority": "secondary",
      "content_adaptation": "How to adapt LinkedIn content for Twitter/X — threading strategy, brevity, engagement patterns",
      "format_mix": { "threads": "35%", "single_tweets": "40%", "quote_tweets": "15%", "polls": "10%" },
      "posting_frequency": "e.g., 2-3x/day",
      "best_times": "Best times for Twitter",
      "tone_adjustment": "How tone shifts for Twitter — usually more casual, punchier",
      "repurpose_strategy": "Which LinkedIn content works on Twitter and how to transform it",
      "growth_tactics": ["Twitter-specific growth tactics"],
      "metrics_to_track": ["impressions", "engagement_rate", "follower_growth"]
    }
  ],
  "cross_platform_strategy": "Overall approach to managing content across platforms — which is the source of truth, how content flows between platforms",
  "repurpose_workflow": [
    {
      "source_platform": "linkedin",
      "target_platform": "twitter",
      "transformation": "Specific steps to transform content — e.g., break into thread, extract key insight as single tweet"
    }
  ],
  "platform_synergies": ["How platforms feed each other — e.g., Twitter drives LinkedIn DMs, LinkedIn articles boost SEO"]
}

Rules:
- Include 3-5 platforms: LinkedIn (always primary), then Twitter/X, Newsletter, Instagram, and optionally YouTube/TikTok/podcast
- Each platform needs specific, actionable adaptation guidance — not generic advice
- format_mix percentages must sum to 100% per platform
- growth_tactics should be specific to this creator's niche, not generic social media tips
- repurpose_workflow should have 3-5 concrete transformation steps
- Tone adjustments should reference the voice profile specifics`;
}

export async function generatePlatformPlaybook(
  positioning: PositioningResult,
  voiceProfile: VoiceProfile,
  pillars: ContentPillar[],
  competitorIntel: AggregatedCompetitorIntel,
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any },
  userIntel?: { credibility?: any; positioning_gaps?: any }
): Promise<PlatformPlaybook> {
  return generateJson<PlatformPlaybook>({
    task: "strategy",
    system: PLATFORM_PLAYBOOK_SYSTEM,
    prompt: buildPlatformPlaybookPrompt(positioning, voiceProfile, pillars, competitorIntel, marketIntel, userIntel),
  });
}

// ========================= PHASE E: SMART CALENDAR =========================

const ALL_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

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

  return `Generate a week of LinkedIn content. You MUST create EXACTLY ${enabledDays.length} entries — one entry for each enabled day listed below. No more, no less.

ENABLED DAYS (create exactly one entry for each):
${enabledDays.map((d, i) => `${i + 1}. ${d.day} at ${d.time}`).join("\n")}

CONTENT PILLARS:
${JSON.stringify(pillars, null, 2)}

RESEARCH PACK (${research.length} sources):
${research.slice(0, 20).map((r) => `- [${r.bucket}] "${r.title}" — Stats: ${r.key_stats.join(", ") || "none extracted"}`).join("\n")}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Word count: ${voiceProfile.word_count_range.min}-${voiceProfile.word_count_range.max}
- Opening style: ${voiceProfile.opening_style}
- CTA style: ${voiceProfile.cta_style}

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

CRITICAL RULES:
- Generate EXACTLY ${enabledDays.length} entries, one per enabled day: ${enabledDays.map((d) => d.day).join(", ")}
- Do NOT create entries for disabled days (${ALL_DAYS.filter((d) => !enabledDays.find((e) => e.day === d)).join(", ") || "none"} are OFF)
- Do NOT create multiple entries for the same day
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
  marketIntel?: { audience_portrait?: any; market_gaps?: any; trend_radar?: any };
  userIntel?: { credibility?: any; positioning_gaps?: any };
}

export interface StrategyAgentOutput {
  voiceProfile: VoiceProfile;
  positioning: PositioningResult;
  pillars: ContentPillar[];
  research: ResearchResult[];
  calendar: CalendarWeek;
  brandIdentity: BrandIdentity | null;
  antiPlaybook: AntiPlaybook | null;
  contentPsychology: ContentPsychology | null;
  platformPlaybook: PlatformPlaybook | null;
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

  // Phase D2/D3/D4 + Phase E: Run in parallel — brand identity, anti-playbook,
  // content psychology, and calendar generation are all independent
  const [brandIdentity, antiPlaybook, contentPsychology, platformPlaybook, calendar] =
    await Promise.all([
      generateBrandIdentity(
        positioning,
        voiceProfile,
        validated.content_pillars,
        input.marketIntel,
        input.userIntel
      ).catch(() => null),
      generateAntiPlaybook(
        positioning,
        voiceProfile,
        validated.content_pillars,
        input.competitorIntel,
        input.marketIntel,
        input.userIntel
      ).catch(() => null),
      generateContentPsychology(
        positioning,
        voiceProfile,
        validated.content_pillars,
        input.marketIntel,
        input.userIntel
      ).catch(() => null),
      generatePlatformPlaybook(
        positioning,
        voiceProfile,
        validated.content_pillars,
        input.competitorIntel,
        input.marketIntel,
        input.userIntel
      ).catch(() => null),
      generateCalendar(
        validated.content_pillars,
        validated.enriched_research,
        voiceProfile,
        input.postingSchedule,
        input.competitorIntel.avg_format_performance
      ),
    ]);

  return {
    voiceProfile,
    positioning,
    pillars: validated.content_pillars,
    research: validated.enriched_research,
    calendar,
    brandIdentity,
    antiPlaybook,
    contentPsychology,
    platformPlaybook,
  };
}
