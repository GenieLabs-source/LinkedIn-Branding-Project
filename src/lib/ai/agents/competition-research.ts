import { generateJson } from "../router";
import { searchMultiple, type TavilyResult } from "../tavily";
import type {
  CompetitorAnalysis,
  FormatPerformance,
  PostingTimeData,
  TopPost,
} from "@/types";

// ---------------------------------------------------------------------------
// Competition Research Agent — Layer 1
//
// Uses Tavily web search (no LinkedIn scraping) to research competitors:
//   1. Accept competitor names OR discover them from user's niche/goal
//   2. Search public web for their content, articles, interviews, mentions
//   3. Analyze positioning, content strategy, format preferences
//   4. Identify content gaps and opportunities
//   5. Return structured intel for Strategy Agent
// ---------------------------------------------------------------------------

const ANALYSIS_SYSTEM = `You are a competitive intelligence analyst specializing in multi-platform content strategy.
Given web research about a competitor, analyze their FULL content presence across all platforms — LinkedIn, Twitter/X, Instagram, TikTok, YouTube, Reddit, Facebook, podcasts, newsletters, blogs, and any other platform where they publish.

Focus on:
- What topics they consistently talk about across platforms
- Which platforms they're most active on and what content works on each
- Their format preferences per platform (text, images, carousels, reels, threads, long-form)
- Cross-platform content repurposing patterns (do they adapt content per platform or cross-post?)
- Their positioning and target audience
- Gaps in their content coverage
- Engagement signals from any public data found
- Hook and persuasion mechanics: what hook types they use, CTA patterns, psychological triggers
- Positioning archetype and brand identity: tone of voice, implicit promise, personal vs professional mix
- Content psychology: dominant emotional register, emotional range, trust-building patterns, community dynamics
- Anti-patterns: tactics that get engagement but hurt authority, declining tactics, oversaturated hooks/formats
- Visual strategy: dominant colors, image style, carousel structure, video approach, visual branding consistency, visual hooks

Be specific with numbers and patterns. No generic observations.
Return valid JSON only.`;

const DISCOVERY_SYSTEM = `You are a competitive landscape researcher.
Given a user's goal and niche, identify the top competitors they should study on LinkedIn.
Use the web research results to find real people who are prominent in this space.
Return valid JSON only.`;

// ---------------------------------------------------------------------------
// Discover competitors automatically from user's niche
// ---------------------------------------------------------------------------

export async function discoverCompetitors(
  userGoal: string,
  userNiche: string,
  count = 5
): Promise<string[]> {
  const searchQueries = [
    `top LinkedIn creators ${userNiche} 2026`,
    `best ${userNiche} thought leaders LinkedIn`,
    `${userNiche} influencers content creators`,
  ];

  const searchResults = await searchMultiple(searchQueries, 5);

  const discovered = await generateJson<{ competitors: string[] }>({
    task: "research",
    system: DISCOVERY_SYSTEM,
    prompt: `Based on these web search results, identify the top ${count} LinkedIn content creators/thought leaders in this space.

USER'S GOAL: "${userGoal}"
USER'S NICHE: "${userNiche}"

WEB RESEARCH:
${searchResults.map((r) => `- "${r.title}" (${r.url})\n  ${r.content.slice(0, 300)}`).join("\n\n")}

Return JSON:
{
  "competitors": ["Full Name 1", "Full Name 2", ...]
}

Only include real people you found evidence of in the search results. If you can't find enough, return fewer.`,
  });

  return discovered.competitors;
}

// ---------------------------------------------------------------------------
// Research a single competitor via web search
// ---------------------------------------------------------------------------

function buildSearchQueries(competitorName: string): string[] {
  return [
    `"${competitorName}" LinkedIn posts content strategy`,
    `"${competitorName}" Twitter OR X threads insights`,
    `"${competitorName}" Instagram TikTok content`,
    `"${competitorName}" Reddit YouTube articles podcast interviews`,
    `"${competitorName}" thought leadership expertise`,
  ];
}

function buildCompetitorPrompt(
  competitorName: string,
  searchResults: TavilyResult[],
  userGoal: string
): string {
  const researchContext = searchResults
    .map(
      (r) =>
        `SOURCE: ${r.title}\nURL: ${r.url}\nCONTENT: ${r.content.slice(0, 500)}`
    )
    .join("\n\n---\n\n");

  return `Analyze this competitor's FULL multi-platform content strategy based on web research. Relative to the user's goal.

COMPETITOR: ${competitorName}

USER'S GOAL: "${userGoal}"

WEB RESEARCH RESULTS:
${researchContext}

Return JSON:
{
  "analysis": {
    "positioning": "What they're known for based on the research",
    "content_pillars": ["Their 3-5 main topics"],
    "posting_frequency": "Estimated posts per week across all platforms",
    "engagement_level": "low/medium/high based on their prominence in search results",
    "strengths": ["What they do well in content"],
    "weaknesses": ["Gaps and weaknesses in their content strategy"],
    "active_platforms": ["linkedin", "twitter", "instagram", "youtube", "tiktok", "newsletter", "podcast", "blog"],
    "platform_strategy": "How they use different platforms — do they repurpose, cross-post, or create unique content per platform?"
  },
  "format_performance": {
    "text": { "avg_engagement": 0, "percentage": 40 },
    "image": { "avg_engagement": 0, "percentage": 25 },
    "carousel": { "avg_engagement": 0, "percentage": 20 },
    "reel": { "avg_engagement": 0, "percentage": 10 },
    "article": { "avg_engagement": 0, "percentage": 5 }
  },
  "best_posting_times": [
    { "day": "tuesday", "hour": 9, "avg_engagement": 0 },
    { "day": "thursday", "hour": 8, "avg_engagement": 0 }
  ],
  "top_post_patterns": [
    {
      "content_preview": "Example of their typical content style",
      "format": "text",
      "likes": 0, "comments": 0, "reposts": 0,
      "hook": "The opening hook pattern they use",
      "topic": "Topic category"
    }
  ],
  "content_gaps": ["Topics relevant to the user's goal that this competitor doesn't cover well"],
  "hook_mechanics": {
    "top_hook_types": [
      { "type": "data shock | contrarian reframe | story opener | direct challenge | curiosity gap | authority proof | vulnerability play | list/framework", "example": "Actual example of this hook from their content", "effectiveness": "high | medium | low" }
    ],
    "cta_patterns": [
      { "type": "question | link | reshare request | DM invite", "example": "Example CTA from their content" }
    ],
    "psychological_triggers": ["social proof", "scarcity", "authority", "loss aversion", "identity play", "reciprocity", "controversy"]
  },
  "positioning_identity": {
    "archetype": "Thought Leader | Practitioner | Educator | Entertainer | Curator | Provocateur | Community Builder",
    "implicit_promise": "What the audience gets by following this person",
    "tone_spectrum": { "formal_casual": 5, "humble_confident": 5, "educational_entertaining": 5 },
    "personal_vs_professional": "Description of personal vs professional content ratio and style"
  },
  "content_psychology": {
    "dominant_emotion": "aspiration | fear | curiosity | anger | belonging | validation | surprise",
    "emotional_range": ["List of emotions this creator uses"],
    "trust_building_pattern": "How they build trust with their audience",
    "community_health": "Description of community engagement quality and dynamics"
  },
  "anti_patterns": ["Tactics that get engagement but don't build authority", "Declining tactics they still use", "Oversaturated hooks/formats in this niche"],
  "visual_strategy": {
    "dominant_colors": ["#hex or color names they consistently use in images, carousels, and branded content"],
    "image_style": "photo-heavy | illustration | data-viz | memes | stock | custom-graphics | mixed",
    "carousel_structure": "How they structure carousels — typical slide count, layout pattern (title slide + content + CTA), text density, use of icons/charts",
    "visual_branding_consistency": "How consistent their visual identity is across posts — same fonts, colors, templates, or varied/inconsistent",
    "video_style": "talking head | screen share | animated | b-roll | none — description of their video approach",
    "visual_hooks": ["Specific visual techniques they use to stop the scroll — bold text overlays, contrasting colors, face close-ups, data callouts"],
    "brand_recognition_elements": ["Elements that make their content instantly recognizable — logo placement, color scheme, template style, watermarks, signature layouts"]
  }
}

Search for evidence across ALL platforms — LinkedIn, Twitter/X, Instagram, TikTok, YouTube, Reddit, podcasts, newsletters, blogs.
Only list platforms in active_platforms where you found actual evidence of their presence.
Estimate format_performance based on cross-platform evidence and industry norms.
For top_post_patterns, generate 3-5 examples of their best content from ANY platform.

For hook_mechanics:
- Identify 3-8 hook types they use most. Pick from: data shock, contrarian reframe, story opener, direct challenge, curiosity gap, authority proof, vulnerability play, list/framework. Include actual examples.
- Note which CTA patterns they favor (question, link, reshare request, DM invite).
- List the psychological triggers present in their content.

For positioning_identity:
- Pick ONE primary archetype from: Thought Leader, Practitioner, Educator, Entertainer, Curator, Provocateur, Community Builder.
- tone_spectrum values are 1-10 scales: formal_casual (1=very formal, 10=very casual), humble_confident (1=very humble, 10=very confident), educational_entertaining (1=pure educational, 10=pure entertainment).

For content_psychology:
- Identify the dominant emotion and the full emotional range they employ.
- Describe specific trust-building patterns (e.g., showing failures, citing sources, case studies).
- Assess community health: are comments substantive or just emojis? Do they reply?

For anti_patterns:
- List 2-5 specific tactics that get engagement but erode credibility, are declining in effectiveness, or are oversaturated in this niche.

For visual_strategy:
- Identify dominant colors from their branded images, carousels, and thumbnails.
- Describe their image style — do they use photos, custom graphics, data visualizations, memes, or stock?
- For carousel_structure, note typical slide count (5-slide, 10-slide), layout patterns, text density.
- Assess visual branding consistency — do all posts look like they come from the same brand?
- Note video style if they produce video content.
- List 3-5 visual hooks — techniques they use to stop the scroll visually.
- List brand recognition elements — what makes their posts instantly recognizable in a feed.`;
}

interface CompetitorResearchResult {
  analysis: CompetitorAnalysis;
  format_performance: FormatPerformance;
  best_posting_times: PostingTimeData[];
  top_post_patterns: TopPost[];
  content_gaps: string[];
  hook_mechanics: {
    top_hook_types: Array<{ type: string; example: string; effectiveness: string }>;
    cta_patterns: Array<{ type: string; example: string }>;
    psychological_triggers: string[];
  };
  positioning_identity: {
    archetype: string;
    implicit_promise: string;
    tone_spectrum: { formal_casual: number; humble_confident: number; educational_entertaining: number };
    personal_vs_professional: string;
  };
  content_psychology: {
    dominant_emotion: string;
    emotional_range: string[];
    trust_building_pattern: string;
    community_health: string;
  };
  anti_patterns: string[];
  visual_strategy: {
    dominant_colors: string[];
    image_style: string;
    carousel_structure: string;
    visual_branding_consistency: string;
    video_style: string;
    visual_hooks: string[];
    brand_recognition_elements: string[];
  };
}

export async function analyzeCompetitor(
  competitorName: string,
  userGoal: string
): Promise<{
  name: string;
  searchResults: TavilyResult[];
  research: CompetitorResearchResult;
}> {
  const queries = buildSearchQueries(competitorName);
  const searchResults = await searchMultiple(queries, 4);

  const research = await generateJson<CompetitorResearchResult>({
    task: "competitor-analysis",
    system: ANALYSIS_SYSTEM,
    prompt: buildCompetitorPrompt(competitorName, searchResults, userGoal),
  });

  return { name: competitorName, searchResults, research };
}

// ---------------------------------------------------------------------------
// Analyze all competitors (names or auto-discover)
// ---------------------------------------------------------------------------

export async function analyzeAllCompetitors(
  competitorNames: string[],
  userGoal: string
): Promise<{
  competitors: Array<{
    name: string;
    searchResults: TavilyResult[];
    research: CompetitorResearchResult;
  }>;
  aggregated: AggregatedCompetitorIntel;
}> {
  const competitors = [];
  for (const name of competitorNames) {
    const result = await analyzeCompetitor(name, userGoal);
    competitors.push(result);
  }

  const aggregated = aggregateCompetitorIntel(competitors);

  return { competitors, aggregated };
}

// ---------------------------------------------------------------------------
// Aggregation: combine insights from all competitors
// ---------------------------------------------------------------------------

export interface AggregatedCompetitorIntel {
  all_content_gaps: string[];
  avg_format_performance: FormatPerformance;
  best_posting_times: PostingTimeData[];
  common_pillars: string[];
  unique_opportunities: string[];
  common_hook_types: Array<{ type: string; count: number; effectiveness: string }>;
  niche_archetypes: Array<{ archetype: string; competitors: string[] }>;
  emotional_landscape: Array<{ emotion: string; count: number }>;
  anti_patterns: string[];
  visual_trends: {
    common_colors: string[];
    dominant_image_styles: Array<{ style: string; count: number }>;
    carousel_patterns: string[];
    visual_hooks: string[];
    brand_consistency_avg: string;
  };
}

function aggregateCompetitorIntel(
  competitors: Array<{
    name: string;
    research: CompetitorResearchResult;
  }>
): AggregatedCompetitorIntel {
  if (competitors.length === 0) {
    return {
      all_content_gaps: [],
      avg_format_performance: {
        text: { avg_engagement: 0, percentage: 40 },
        image: { avg_engagement: 0, percentage: 25 },
        carousel: { avg_engagement: 0, percentage: 20 },
        reel: { avg_engagement: 0, percentage: 10 },
        article: { avg_engagement: 0, percentage: 5 },
      },
      best_posting_times: [],
      common_pillars: [],
      unique_opportunities: [],
      common_hook_types: [],
      niche_archetypes: [],
      emotional_landscape: [],
      anti_patterns: [],
      visual_trends: {
        common_colors: [],
        dominant_image_styles: [],
        carousel_patterns: [],
        visual_hooks: [],
        brand_consistency_avg: "unknown",
      },
    };
  }

  const gapCounts = new Map<string, number>();
  for (const c of competitors) {
    for (const gap of c.research.content_gaps || []) {
      const key = gap.toLowerCase();
      gapCounts.set(key, (gapCounts.get(key) || 0) + 1);
    }
  }
  const all_content_gaps = [...gapCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([gap]) => gap);

  const formats = ["text", "image", "carousel", "reel", "article"] as const;
  const avg_format_performance = {} as FormatPerformance;
  for (const fmt of formats) {
    const perfs = competitors
      .map((c) => c.research.format_performance?.[fmt])
      .filter((p): p is { avg_engagement: number; percentage: number } => !!p && typeof p.avg_engagement === "number");
    avg_format_performance[fmt] = {
      avg_engagement: perfs.length > 0
        ? perfs.reduce((s, p) => s + p.avg_engagement, 0) / perfs.length
        : 0,
      percentage: perfs.length > 0
        ? perfs.reduce((s, p) => s + p.percentage, 0) / perfs.length
        : 0,
    };
  }

  const pillarCounts = new Map<string, number>();
  for (const c of competitors) {
    for (const pillar of c.research.analysis?.content_pillars || []) {
      const key = pillar.toLowerCase();
      pillarCounts.set(key, (pillarCounts.get(key) || 0) + 1);
    }
  }
  const common_pillars = [...pillarCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([pillar]) => pillar);

  const best_posting_times = competitors
    .flatMap((c) => c.research.best_posting_times || [])
    .filter((t): t is PostingTimeData => !!t && typeof t.avg_engagement === "number")
    .sort((a, b) => b.avg_engagement - a.avg_engagement)
    .slice(0, 10);

  const unique_opportunities = all_content_gaps.filter(
    (gap) => !common_pillars.some((p) => gap.includes(p))
  );

  // Aggregate hook types across competitors
  const hookCounts = new Map<string, { count: number; effectivenessScores: string[] }>();
  for (const c of competitors) {
    for (const hook of c.research.hook_mechanics?.top_hook_types || []) {
      const key = (hook.type || "").toLowerCase();
      if (!key) continue;
      const existing = hookCounts.get(key) || { count: 0, effectivenessScores: [] };
      existing.count += 1;
      existing.effectivenessScores.push(hook.effectiveness || "medium");
      hookCounts.set(key, existing);
    }
  }
  const common_hook_types = [...hookCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([type, data]) => {
      const effMap: Record<string, number> = { high: 3, medium: 2, low: 1 };
      const avgEff = data.effectivenessScores.reduce((s, e) => s + (effMap[e] || 2), 0) / data.effectivenessScores.length;
      return {
        type,
        count: data.count,
        effectiveness: avgEff >= 2.5 ? "high" : avgEff >= 1.5 ? "medium" : "low",
      };
    });

  // Aggregate archetypes — which competitors occupy which archetype
  const archetypeMap = new Map<string, string[]>();
  for (const c of competitors) {
    const archetype = (c.research.positioning_identity?.archetype || "").toLowerCase();
    if (!archetype) continue;
    const existing = archetypeMap.get(archetype) || [];
    existing.push(c.name);
    archetypeMap.set(archetype, existing);
  }
  const niche_archetypes = [...archetypeMap.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([archetype, comps]) => ({ archetype, competitors: comps }));

  // Aggregate emotional landscape
  const emotionCounts = new Map<string, number>();
  for (const c of competitors) {
    const dominant = (c.research.content_psychology?.dominant_emotion || "").toLowerCase();
    if (dominant) {
      emotionCounts.set(dominant, (emotionCounts.get(dominant) || 0) + 1);
    }
    for (const emotion of c.research.content_psychology?.emotional_range || []) {
      const key = (emotion || "").toLowerCase();
      if (key) {
        emotionCounts.set(key, (emotionCounts.get(key) || 0) + 1);
      }
    }
  }
  const emotional_landscape = [...emotionCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([emotion, count]) => ({ emotion, count }));

  // Aggregate anti-patterns (deduplicated)
  const antiPatternSet = new Set<string>();
  for (const c of competitors) {
    for (const ap of c.research.anti_patterns || []) {
      if (ap) antiPatternSet.add(ap);
    }
  }
  const anti_patterns = [...antiPatternSet];

  // Aggregate visual strategy trends
  const colorCounts = new Map<string, number>();
  const imageStyleCounts = new Map<string, number>();
  const allCarouselPatterns: string[] = [];
  const allVisualHooks = new Set<string>();
  const consistencyLabels: string[] = [];

  for (const c of competitors) {
    const vs = c.research.visual_strategy;
    if (!vs) continue;
    for (const color of vs.dominant_colors || []) {
      const key = color.toLowerCase();
      colorCounts.set(key, (colorCounts.get(key) || 0) + 1);
    }
    if (vs.image_style) {
      const key = vs.image_style.toLowerCase();
      imageStyleCounts.set(key, (imageStyleCounts.get(key) || 0) + 1);
    }
    if (vs.carousel_structure) {
      allCarouselPatterns.push(vs.carousel_structure);
    }
    for (const hook of vs.visual_hooks || []) {
      if (hook) allVisualHooks.add(hook);
    }
    if (vs.visual_branding_consistency) {
      consistencyLabels.push(vs.visual_branding_consistency);
    }
  }

  const visual_trends = {
    common_colors: [...colorCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([color]) => color),
    dominant_image_styles: [...imageStyleCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([style, count]) => ({ style, count })),
    carousel_patterns: allCarouselPatterns.slice(0, 5),
    visual_hooks: [...allVisualHooks].slice(0, 10),
    brand_consistency_avg: consistencyLabels.length > 0
      ? consistencyLabels[0]
      : "unknown",
  };

  return {
    all_content_gaps,
    avg_format_performance,
    best_posting_times,
    common_pillars,
    unique_opportunities,
    common_hook_types,
    niche_archetypes,
    emotional_landscape,
    anti_patterns,
    visual_trends,
  };
}
