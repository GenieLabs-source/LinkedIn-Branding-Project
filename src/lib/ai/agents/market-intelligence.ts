import { generateJson } from "../router";
import { searchMultiple, type TavilyResult } from "../tavily";

// ---------------------------------------------------------------------------
// Market Intelligence Agent
//
// Uses Tavily web search + Claude AI analysis to gather structured market data
// across five dimensions:
//   1.1  Market Sizing (TAM / SAM / SOM)
//   1.2  Platform Distribution Map
//   1.3  Audience Portrait
//   1.4  Market Gap Analysis
//   1.5  Niche Trend Radar
// ---------------------------------------------------------------------------

// ========================= TYPES =========================

export interface MarketIntelligenceInput {
  niche: string;
  country: string;
  goal: string;
  userFollowerCount?: number;
}

export interface MarketSizing {
  tam: {
    value: string;
    description: string;
    source_hint: string;
  };
  sam: {
    value: string;
    description: string;
    source_hint: string;
  };
  som: {
    value: string;
    description: string;
    rationale: string;
  };
  market_maturity: "early-growth" | "growth" | "peak-saturation" | "declining";
  maturity_signals: string[];
  yoy_conversation_growth: {
    estimate_percent: number;
    confidence: "low" | "medium" | "high";
    supporting_evidence: string[];
  };
}

export interface PlatformDistribution {
  platforms: Array<{
    name: string;
    audience_percent: number;
    dominant_format: string;
    engagement_quality: "low" | "medium" | "high";
    notes: string;
  }>;
  cross_platform_overlap: string;
  recommended_primary: string;
  recommended_secondary: string;
  platform_rationale: string;
}

export interface AudiencePortrait {
  demographics: {
    job_titles: string[];
    seniority_levels: string[];
    company_sizes: string[];
    geographies: string[];
    age_range: string;
  };
  behavioral: {
    preferred_formats: string[];
    activity_windows: string[];
    language_register: string;
    content_consumption_depth: "skimmers" | "moderate" | "deep-readers" | "mixed";
  };
  pain_points: string[];
  aspirations: string[];
  content_triggers: string[];
}

export interface MarketGap {
  high_demand_low_supply_topics: Array<{
    topic: string;
    demand_signal: string;
    supply_gap: string;
  }>;
  underutilized_formats: Array<{
    format: string;
    opportunity: string;
  }>;
  ignored_audience_segments: Array<{
    segment: string;
    why_ignored: string;
    opportunity_size: string;
  }>;
  unoccupied_positioning_angles: Array<{
    angle: string;
    why_open: string;
    risk_level: "low" | "medium" | "high";
  }>;
}

export interface NicheTrendRadar {
  rising_topics: Array<{
    topic: string;
    momentum: "emerging" | "accelerating" | "surging";
    timeframe: string;
    evidence: string;
  }>;
  declining_topics: Array<{
    topic: string;
    status: "plateauing" | "declining" | "oversaturated";
    evidence: string;
  }>;
  emerging_formats: Array<{
    format: string;
    platform_origin: string;
    traction_signal: string;
  }>;
  cross_platform_migrations: Array<{
    topic: string;
    origin_platform: string;
    destination_platform: string;
    migration_stage: "early" | "mid" | "mainstream";
  }>;
  seasonal_opportunities: Array<{
    event_or_season: string;
    timing: string;
    content_angle: string;
  }>;
}

export interface MarketIntelligence {
  niche: string;
  country: string;
  generated_at: string;
  market_sizing: MarketSizing;
  platform_distribution: PlatformDistribution;
  audience_portrait: AudiencePortrait;
  market_gaps: MarketGap;
  trend_radar: NicheTrendRadar;
}

// ========================= SEARCH QUERY BUILDERS =========================

function buildMarketSizingQueries(niche: string, country: string): string[] {
  return [
    `${niche} market size TAM 2025 2026 ${country}`,
    `${niche} industry report market growth rate`,
    `${niche} content creator economy market opportunity`,
    `${niche} LinkedIn audience size professionals ${country}`,
  ];
}

function buildAudienceQueries(niche: string, country: string): string[] {
  return [
    `${niche} target audience demographics LinkedIn ${country}`,
    `${niche} professionals pain points challenges 2026`,
    `${niche} content consumption habits preferred formats`,
    `${niche} audience behavior social media engagement patterns`,
  ];
}

function buildTrendQueries(niche: string): string[] {
  return [
    `${niche} trending topics 2026 latest`,
    `${niche} emerging trends content creators`,
    `${niche} oversaturated topics declining interest`,
    `${niche} viral content formats new platforms`,
    `${niche} Reddit Twitter LinkedIn trending discussions`,
  ];
}

// ========================= SYSTEM PROMPTS =========================

const MARKET_SIZING_SYSTEM = `You are a market research analyst specializing in creator economies and professional content niches.
Given web research results, extract structured market intelligence about the size, maturity, and growth trajectory of a niche.

Rules:
- Use specific numbers from the research when available; otherwise provide well-reasoned estimates with clear rationale
- TAM = total addressable market (everyone who could benefit from content in this niche globally)
- SAM = serviceable addressable market (subset reachable on LinkedIn and adjacent platforms in the target country)
- SOM = serviceable obtainable market (realistic audience a single creator can capture in 12-18 months)
- If the user has a follower count, factor it into the SOM estimate
- Market maturity must be assessed from concrete signals, not guesswork
- YoY conversation growth should be estimated from search trend data, publication frequency, and community growth signals
- Return valid JSON only`;

const AUDIENCE_PLATFORM_SYSTEM = `You are a digital audience strategist who maps professional communities across platforms.
Given web research about a niche, build a detailed audience portrait and platform distribution map.

Rules:
- Platform percentages must sum to 100% (approximate how the target audience distributes their professional content time)
- Be specific about job titles — "marketing managers" not "marketers"
- Activity windows should reference specific days/times with timezone context
- Language register means: formal/academic, business-professional, casual-expert, meme-fluent, etc.
- Content consumption depth: do they read 200-word posts or 2000-word articles?
- Pain points must be visceral and specific, not generic ("can't attribute content ROI to pipeline" not "marketing is hard")
- Aspirations should reflect career/business goals content can address
- Cross-platform overlap: quantify how much the same people appear on multiple platforms
- Platform recommendations must be justified with data from the research
- Return valid JSON only`;

const GAP_TREND_SYSTEM = `You are a content market analyst specializing in identifying whitespace opportunities and trend trajectories.
Given web research about a niche, identify market gaps (underserved demand) and trend signals (momentum shifts).

Rules:
- High-demand topics: look for questions asked frequently with few quality answers, comment threads requesting more content, search volume signals
- Supply gap: evidence that existing creators are NOT covering this well — generic coverage, outdated takes, wrong format
- Underutilized formats: formats that work in adjacent niches but haven't been adopted here yet
- Ignored segments: sub-audiences within the niche that no creator specifically targets
- Positioning angles: narrative frames or expertise combinations that nobody owns yet
- Rising topics: must have concrete evidence (publication dates, engagement spikes, community growth)
- Declining topics: topics where engagement is dropping or content is becoming commoditized
- Cross-platform migration: topics that start trending on X/Reddit/TikTok before entering LinkedIn
- Seasonal opportunities: industry events, budget cycles, hiring seasons, regulatory deadlines
- Return valid JSON only`;

// ========================= PROMPT BUILDERS =========================

function buildMarketSizingPrompt(
  niche: string,
  country: string,
  goal: string,
  userFollowerCount: number | undefined,
  marketResults: TavilyResult[],
  audienceResults: TavilyResult[]
): string {
  const allResults = [...marketResults, ...audienceResults];
  const researchContext = allResults
    .map(
      (r) =>
        `SOURCE: ${r.title}\nURL: ${r.url}\nDATE: ${r.published_date || "unknown"}\nCONTENT: ${r.content.slice(0, 400)}`
    )
    .join("\n\n---\n\n");

  return `Analyze market size and maturity for the following niche based on web research.

NICHE: "${niche}"
COUNTRY: "${country}"
CREATOR'S GOAL: "${goal}"
${userFollowerCount !== undefined ? `CURRENT FOLLOWER COUNT: ${userFollowerCount}` : "NEW CREATOR (no existing audience)"}

WEB RESEARCH (${allResults.length} sources):
${researchContext}

Return JSON:
{
  "tam": {
    "value": "e.g., 2.4M professionals globally",
    "description": "Total addressable market — all professionals who could benefit from ${niche} content",
    "source_hint": "Which research source or reasoning supports this estimate"
  },
  "sam": {
    "value": "e.g., 380K on LinkedIn in ${country}",
    "description": "Serviceable addressable market — reachable via LinkedIn and adjacent platforms in ${country}",
    "source_hint": "Evidence from research"
  },
  "som": {
    "value": "e.g., 8K-15K engaged followers in 12-18 months",
    "description": "Realistic obtainable audience for a single creator",
    "rationale": "Based on niche saturation, content quality bar, and ${userFollowerCount !== undefined ? `current base of ${userFollowerCount}` : "starting from zero"}"
  },
  "market_maturity": "early-growth | growth | peak-saturation | declining",
  "maturity_signals": [
    "3-5 concrete signals that indicate the maturity level",
    "e.g., 'Number of ${niche} newsletters launched in 2025 up 140% — growth phase signal'",
    "e.g., 'Top 10 creators all posting identical frameworks — saturation signal'"
  ],
  "yoy_conversation_growth": {
    "estimate_percent": 25,
    "confidence": "low | medium | high",
    "supporting_evidence": [
      "Specific data points from research that support growth estimate",
      "e.g., 'LinkedIn posts mentioning ${niche} up 35% per Taplio data'"
    ]
  }
}

Use real numbers from the research wherever possible. Where exact data isn't available, provide reasoned estimates and flag the confidence level. Do not invent specific statistics — say "estimated" when approximating.`;
}

function buildAudiencePlatformPrompt(
  niche: string,
  country: string,
  goal: string,
  audienceResults: TavilyResult[],
  trendResults: TavilyResult[]
): string {
  const allResults = [...audienceResults, ...trendResults];
  const researchContext = allResults
    .map(
      (r) =>
        `SOURCE: ${r.title}\nURL: ${r.url}\nDATE: ${r.published_date || "unknown"}\nCONTENT: ${r.content.slice(0, 400)}`
    )
    .join("\n\n---\n\n");

  return `Build a detailed audience portrait and platform distribution map for this niche.

NICHE: "${niche}"
COUNTRY: "${country}"
CREATOR'S GOAL: "${goal}"

WEB RESEARCH (${allResults.length} sources):
${researchContext}

Return JSON:
{
  "platform_distribution": {
    "platforms": [
      {
        "name": "LinkedIn",
        "audience_percent": 40,
        "dominant_format": "text posts and carousels",
        "engagement_quality": "high",
        "notes": "Primary hub for ${niche} professionals; long-form thought leadership performs best"
      },
      {
        "name": "X (Twitter)",
        "audience_percent": 20,
        "dominant_format": "threads and hot takes",
        "engagement_quality": "medium",
        "notes": "Fast-moving discussion; good for real-time commentary"
      }
    ],
    "cross_platform_overlap": "Estimated % of audience active on 2+ platforms and how they differ in behavior",
    "recommended_primary": "Platform name",
    "recommended_secondary": "Platform name",
    "platform_rationale": "Why these two platforms — reference the goal and research data"
  },
  "audience_portrait": {
    "demographics": {
      "job_titles": ["5-8 specific job titles, e.g., 'VP of Engineering', 'Senior Product Manager'"],
      "seniority_levels": ["e.g., 'mid-senior (5-12 years)', 'director-level'"],
      "company_sizes": ["e.g., 'Series A-C startups (50-500 employees)', 'Enterprise (5000+)'"],
      "geographies": ["Top 3-5 regions/cities"],
      "age_range": "e.g., 28-45"
    },
    "behavioral": {
      "preferred_formats": ["Ranked list: e.g., 'short text posts (< 300 words)', 'carousels with frameworks'"],
      "activity_windows": ["e.g., 'Tue-Thu 7-9am EST (commute scroll)', 'Sun evening batch reading'"],
      "language_register": "e.g., 'business-casual with technical depth — avoids buzzwords, uses specific metrics'",
      "content_consumption_depth": "skimmers | moderate | deep-readers | mixed"
    },
    "pain_points": [
      "5-7 specific, visceral pain points — not generic",
      "e.g., 'Spend 6 hours writing a post that gets 12 likes while competitors get 500+'"
    ],
    "aspirations": [
      "4-6 career/business goals this audience has",
      "e.g., 'Build a personal brand that generates inbound consulting leads'"
    ],
    "content_triggers": [
      "3-5 types of content that reliably get this audience to engage",
      "e.g., 'Contrarian takes on widely-held industry beliefs with data backing'"
    ]
  }
}

Include all platforms where this niche audience has meaningful presence — LinkedIn, X, Instagram, YouTube, newsletters, Reddit, TikTok, podcasts, Discord/Slack communities, Facebook groups. Percentages must total 100%.`;
}

function buildGapTrendPrompt(
  niche: string,
  country: string,
  goal: string,
  allResults: TavilyResult[]
): string {
  const researchContext = allResults
    .map(
      (r) =>
        `SOURCE: ${r.title}\nURL: ${r.url}\nDATE: ${r.published_date || "unknown"}\nCONTENT: ${r.content.slice(0, 400)}`
    )
    .join("\n\n---\n\n");

  return `Identify market gaps and trend signals for content creators in this niche.

NICHE: "${niche}"
COUNTRY: "${country}"
CREATOR'S GOAL: "${goal}"

WEB RESEARCH (${allResults.length} sources):
${researchContext}

Return JSON:
{
  "market_gaps": {
    "high_demand_low_supply_topics": [
      {
        "topic": "Specific topic with unmet demand",
        "demand_signal": "Evidence of demand — search volume, questions asked, comment requests",
        "supply_gap": "Why current content doesn't satisfy — too generic, outdated, wrong format, wrong depth"
      }
    ],
    "underutilized_formats": [
      {
        "format": "e.g., interactive LinkedIn carousels with decision frameworks",
        "opportunity": "Why this format would work here — evidence from adjacent niches or platform data"
      }
    ],
    "ignored_audience_segments": [
      {
        "segment": "e.g., 'Solo consultants transitioning from corporate roles'",
        "why_ignored": "Most ${niche} content targets funded startups, ignoring bootstrappers",
        "opportunity_size": "Estimated size or growth signal for this segment"
      }
    ],
    "unoccupied_positioning_angles": [
      {
        "angle": "e.g., '${niche} through the lens of behavioral economics'",
        "why_open": "No prominent creator owns this intersection",
        "risk_level": "low | medium | high — based on whether the angle has proven demand"
      }
    ]
  },
  "trend_radar": {
    "rising_topics": [
      {
        "topic": "Topic gaining momentum",
        "momentum": "emerging | accelerating | surging",
        "timeframe": "e.g., 'last 60 days'",
        "evidence": "Concrete evidence — publication dates, engagement spikes, community mentions"
      }
    ],
    "declining_topics": [
      {
        "topic": "Topic losing steam",
        "status": "plateauing | declining | oversaturated",
        "evidence": "Why — everyone posting the same take, engagement dropping, audience fatigue"
      }
    ],
    "emerging_formats": [
      {
        "format": "e.g., 'async video replies to trending posts'",
        "platform_origin": "Where this format started (e.g., TikTok)",
        "traction_signal": "Evidence it's gaining adoption"
      }
    ],
    "cross_platform_migrations": [
      {
        "topic": "Topic moving between platforms",
        "origin_platform": "Where it started trending",
        "destination_platform": "Where it's now appearing",
        "migration_stage": "early | mid | mainstream"
      }
    ],
    "seasonal_opportunities": [
      {
        "event_or_season": "e.g., 'Q4 budget planning season'",
        "timing": "October-November",
        "content_angle": "How to create content around this — specific angle for the niche"
      }
    ]
  }
}

Provide at least 4 items for high_demand_low_supply_topics, 3 for rising_topics, 3 for declining_topics.
Every item must reference evidence from the research — no speculation without grounding.`;
}

// ========================= MAIN ORCHESTRATOR =========================

export async function runMarketIntelligence(
  input: MarketIntelligenceInput
): Promise<MarketIntelligence> {
  const { niche, country, goal, userFollowerCount } = input;

  // -----------------------------------------------------------------------
  // Batch 1: Run all Tavily searches in parallel
  // -----------------------------------------------------------------------

  const [marketResults, audienceResults, trendResults] = await Promise.all([
    searchMultiple(buildMarketSizingQueries(niche, country), 5),
    searchMultiple(buildAudienceQueries(niche, country), 5),
    searchMultiple(buildTrendQueries(niche), 5),
  ]);

  // -----------------------------------------------------------------------
  // Batch 2: Run Claude analysis calls in parallel
  //   - Call 1: Market sizing (uses market + audience results)
  //   - Call 2: Audience portrait + platform map (uses audience + trend results)
  //   - Call 3: Gap analysis + trend radar (uses all results)
  // -----------------------------------------------------------------------

  const allResults = [...marketResults, ...audienceResults, ...trendResults];

  const [sizingResult, audiencePlatformResult, gapTrendResult] =
    await Promise.all([
      generateJson<MarketSizing>({
        task: "research",
        system: MARKET_SIZING_SYSTEM,
        prompt: buildMarketSizingPrompt(
          niche,
          country,
          goal,
          userFollowerCount,
          marketResults,
          audienceResults
        ),
      }),

      generateJson<{
        platform_distribution: PlatformDistribution;
        audience_portrait: AudiencePortrait;
      }>({
        task: "strategy",
        system: AUDIENCE_PLATFORM_SYSTEM,
        prompt: buildAudiencePlatformPrompt(
          niche,
          country,
          goal,
          audienceResults,
          trendResults
        ),
      }),

      generateJson<{
        market_gaps: MarketGap;
        trend_radar: NicheTrendRadar;
      }>({
        task: "strategy",
        system: GAP_TREND_SYSTEM,
        prompt: buildGapTrendPrompt(niche, country, goal, allResults),
      }),
    ]);

  // -----------------------------------------------------------------------
  // Assemble final output
  // -----------------------------------------------------------------------

  return {
    niche,
    country,
    generated_at: new Date().toISOString(),
    market_sizing: sizingResult,
    platform_distribution: audiencePlatformResult.platform_distribution,
    audience_portrait: audiencePlatformResult.audience_portrait,
    market_gaps: gapTrendResult.market_gaps,
    trend_radar: gapTrendResult.trend_radar,
  };
}
