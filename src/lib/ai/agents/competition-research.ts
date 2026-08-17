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
  "content_gaps": ["Topics relevant to the user's goal that this competitor doesn't cover well"]
}

Search for evidence across ALL platforms — LinkedIn, Twitter/X, Instagram, TikTok, YouTube, Reddit, podcasts, newsletters, blogs.
Only list platforms in active_platforms where you found actual evidence of their presence.
Estimate format_performance based on cross-platform evidence and industry norms.
For top_post_patterns, generate 3-5 examples of their best content from ANY platform.`;
}

interface CompetitorResearchResult {
  analysis: CompetitorAnalysis;
  format_performance: FormatPerformance;
  best_posting_times: PostingTimeData[];
  top_post_patterns: TopPost[];
  content_gaps: string[];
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
}

function aggregateCompetitorIntel(
  competitors: Array<{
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

  return {
    all_content_gaps,
    avg_format_performance,
    best_posting_times,
    common_pillars,
    unique_opportunities,
  };
}
