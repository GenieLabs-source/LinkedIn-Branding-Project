import { generateJson } from "../router";
import { searchMultiple, type TavilyResult } from "../tavily";

// ---------------------------------------------------------------------------
// User Profile Intelligence Agent — Layer 1
//
// Analyzes the user's own strengths, credibility, and positioning gaps:
//   3.1  Credibility & Superpower Audit
//   3.3  Positioning Gap Analysis
//
// Flow:
//   1. Optionally search for user's public presence via Tavily
//   2. Use Claude to analyze profile data + goal against competitor data
//   3. Return structured UserIntelligence result
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UserIntelligenceInput {
  userProfile: Record<string, unknown>;
  userPosts: string[];
  goal: string;
  competitorPositioning?: string[];
}

export interface CredibilityAudit {
  professional_credentials: {
    job_titles: string[];
    companies: string[];
    years_of_experience: number;
    recognizable_brands: string[];
  };
  quantifiable_results: {
    metric: string;
    value: string;
    context: string;
  }[];
  unique_experiences: string[];
  superpower: {
    differentiator: string;
    evidence: string[];
    why_it_matters: string;
  };
  credibility_gaps: {
    gap: string;
    severity: "low" | "medium" | "high";
    suggestion: string;
  }[];
}

export interface PositioningGapAnalysis {
  current_perception: {
    summary: string;
    signals: string[];
    implied_expertise: string[];
  };
  identity_content_mismatch: {
    aspiration: string;
    reality: string;
    gap_description: string;
    recommended_actions: string[];
  }[];
  competitor_positioning_overlap: {
    competitor: string;
    overlap_areas: string[];
    differentiation_areas: string[];
    risk_level: "low" | "medium" | "high";
  }[];
  positioning_recommendations: string[];
}

export interface UserIntelligence {
  credibility_audit: CredibilityAudit;
  positioning_gap_analysis: PositioningGapAnalysis;
  public_presence_summary: string | null;
}

// ---------------------------------------------------------------------------
// System prompts
// ---------------------------------------------------------------------------

const CREDIBILITY_SYSTEM = `You are an expert personal brand strategist who audits professional credibility.
Given a user's LinkedIn profile data, their posts, and any public web presence, map everything that can be leveraged as proof of authority.

Focus on:
- Professional credentials: job titles, companies, years of experience, recognizable brands
- Quantifiable results: revenue generated, growth achieved, team size managed, users reached — extracted from profile/about/posts
- Unique experiences: rare role/industry/geography combinations that set them apart
- Superpower identification: the ONE differentiator vs competitors — be specific and bold
- Credibility gaps: areas where they lack proof points and need to build evidence

Be ruthlessly honest. No flattery. Only observations backed by evidence in the data.
Return valid JSON only.`;

const POSITIONING_SYSTEM = `You are a competitive positioning analyst specializing in personal brands on LinkedIn.
Given a user's profile, their content, their stated goal, and competitor positioning statements, identify the disconnect between how the user wants to be perceived vs how their current content actually positions them.

Focus on:
- Current perception: what their profile and content actually communicate to a reader right now
- Identity-content mismatch: specific gaps between where they want to be and where they are
- Competitor positioning overlap: where they blend in vs where they stand out relative to competitors

Be specific and actionable. Generic advice like "post more consistently" is useless.
Return valid JSON only.`;

// ---------------------------------------------------------------------------
// 3.1 Credibility & Superpower Audit
// ---------------------------------------------------------------------------

function buildCredibilityPrompt(
  userProfile: Record<string, unknown>,
  userPosts: string[],
  webPresence: TavilyResult[],
  goal: string
): string {
  const postSamples = userPosts
    .slice(0, 10)
    .map((p, i) => `--- Post ${i + 1} ---\n${p}`)
    .join("\n\n");

  const webContext = webPresence.length > 0
    ? webPresence
        .map((r) => `SOURCE: ${r.title}\nURL: ${r.url}\nCONTENT: ${r.content.slice(0, 400)}`)
        .join("\n\n---\n\n")
    : "No public web presence data available.";

  return `Perform a complete Credibility & Superpower Audit for this professional.

USER'S GOAL: "${goal}"

LINKEDIN PROFILE DATA:
${JSON.stringify(userProfile, null, 2)}

WRITING SAMPLES:
${postSamples || "No posts available."}

PUBLIC WEB PRESENCE:
${webContext}

Return JSON:
{
  "professional_credentials": {
    "job_titles": ["Current and past titles extracted from profile"],
    "companies": ["Companies they've worked at"],
    "years_of_experience": 0,
    "recognizable_brands": ["Any well-known companies, publications, or institutions"]
  },
  "quantifiable_results": [
    {
      "metric": "e.g., revenue, users, growth rate",
      "value": "e.g., $2M, 50K users, 300%",
      "context": "Where this was achieved and why it matters"
    }
  ],
  "unique_experiences": [
    "Rare combinations of role + industry + geography or unconventional career moves"
  ],
  "superpower": {
    "differentiator": "The ONE thing that makes them uniquely credible — be specific",
    "evidence": ["Data points from their profile/posts that prove this"],
    "why_it_matters": "Why this matters to their target audience given their goal"
  },
  "credibility_gaps": [
    {
      "gap": "What proof point is missing",
      "severity": "low | medium | high",
      "suggestion": "How to fill this gap through content or action"
    }
  ]
}

Extract quantifiable results even if they're buried in the About section or posts.
If you can't find numbers, note that as a credibility gap.
The superpower must be singular and specific — not a list of strengths.`;
}

async function runCredibilityAudit(
  userProfile: Record<string, unknown>,
  userPosts: string[],
  webPresence: TavilyResult[],
  goal: string
): Promise<CredibilityAudit> {
  return generateJson<CredibilityAudit>({
    task: "structured-extraction",
    system: CREDIBILITY_SYSTEM,
    prompt: buildCredibilityPrompt(userProfile, userPosts, webPresence, goal),
  });
}

// ---------------------------------------------------------------------------
// 3.3 Positioning Gap Analysis
// ---------------------------------------------------------------------------

function buildPositioningPrompt(
  userProfile: Record<string, unknown>,
  userPosts: string[],
  goal: string,
  competitorPositioning: string[]
): string {
  const postSamples = userPosts
    .slice(0, 10)
    .map((p, i) => `--- Post ${i + 1} ---\n${p}`)
    .join("\n\n");

  const competitorContext = competitorPositioning.length > 0
    ? competitorPositioning
        .map((c, i) => `Competitor ${i + 1}: ${c}`)
        .join("\n")
    : "No competitor positioning data provided.";

  return `Perform a Positioning Gap Analysis for this professional relative to their goal and competitors.

USER'S GOAL: "${goal}"

LINKEDIN PROFILE DATA:
${JSON.stringify(userProfile, null, 2)}

CONTENT SAMPLES:
${postSamples || "No posts available."}

COMPETITOR POSITIONING STATEMENTS:
${competitorContext}

Return JSON:
{
  "current_perception": {
    "summary": "What a stranger would conclude about this person from their profile and content",
    "signals": ["Specific elements that shape this perception"],
    "implied_expertise": ["Topics/skills their content implies they're expert in"]
  },
  "identity_content_mismatch": [
    {
      "aspiration": "How they want to be seen (inferred from goal)",
      "reality": "How their content actually positions them",
      "gap_description": "The specific disconnect",
      "recommended_actions": ["Concrete content moves to close this gap"]
    }
  ],
  "competitor_positioning_overlap": [
    {
      "competitor": "Competitor description/name",
      "overlap_areas": ["Where this user sounds like the competitor"],
      "differentiation_areas": ["Where this user stands out"],
      "risk_level": "low | medium | high"
    }
  ],
  "positioning_recommendations": [
    "Top 3-5 specific, actionable positioning shifts — not generic advice"
  ]
}

If no competitor data is provided, still analyze current_perception and identity_content_mismatch.
For competitor_positioning_overlap, return an empty array if no competitors are given.
Recommendations must be specific enough to act on this week.`;
}

async function runPositioningGapAnalysis(
  userProfile: Record<string, unknown>,
  userPosts: string[],
  goal: string,
  competitorPositioning: string[]
): Promise<PositioningGapAnalysis> {
  return generateJson<PositioningGapAnalysis>({
    task: "research",
    system: POSITIONING_SYSTEM,
    prompt: buildPositioningPrompt(userProfile, userPosts, goal, competitorPositioning),
  });
}

// ---------------------------------------------------------------------------
// Search for user's public web presence
// ---------------------------------------------------------------------------

function buildPresenceSearchQueries(
  userProfile: Record<string, unknown>
): string[] {
  const name = (userProfile.name as string) || (userProfile.fullName as string) || "";
  const headline = (userProfile.headline as string) || "";
  const company = (userProfile.company as string) || (userProfile.currentCompany as string) || "";

  if (!name) return [];

  const queries: string[] = [
    `"${name}" LinkedIn thought leader`,
    `"${name}" ${headline} articles interviews`,
  ];

  if (company) {
    queries.push(`"${name}" ${company} expertise`);
  }

  return queries;
}

async function searchPublicPresence(
  userProfile: Record<string, unknown>
): Promise<TavilyResult[]> {
  const queries = buildPresenceSearchQueries(userProfile);
  if (queries.length === 0) return [];

  return searchMultiple(queries, 3);
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

export async function runUserIntelligence(
  input: UserIntelligenceInput
): Promise<UserIntelligence> {
  const { userProfile, userPosts, goal, competitorPositioning = [] } = input;

  // Step 1: Search for public presence (parallel-safe, non-blocking)
  const webPresence = await searchPublicPresence(userProfile);

  const publicPresenceSummary =
    webPresence.length > 0
      ? webPresence
          .slice(0, 5)
          .map((r) => `${r.title} (${r.url})`)
          .join("; ")
      : null;

  // Step 2: Run both analyses in parallel
  const [credibilityAudit, positioningGapAnalysis] = await Promise.all([
    runCredibilityAudit(userProfile, userPosts, webPresence, goal),
    runPositioningGapAnalysis(userProfile, userPosts, goal, competitorPositioning),
  ]);

  return {
    credibility_audit: credibilityAudit,
    positioning_gap_analysis: positioningGapAnalysis,
    public_presence_summary: publicPresenceSummary,
  };
}
