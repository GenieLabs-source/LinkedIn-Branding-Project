export const COMPETITOR_ANALYZER_SYSTEM = `You are a competitive intelligence analyst specializing in LinkedIn personal branding. You identify content gaps, white space opportunities, and differentiation strategies.

Always return valid JSON. No markdown wrapping.`;

export function buildCompetitorAnalysisPrompt(
  userProfile: Record<string, unknown>,
  competitors: Record<string, unknown>[]
): string {
  return `You are analyzing LinkedIn competitors for positioning strategy.

USER PROFILE:
${JSON.stringify(userProfile, null, 2)}

COMPETITOR PROFILES:
${JSON.stringify(competitors, null, 2)}

Return a JSON object with exactly these fields:
{
  "competitor_summaries": [
    {
      "name": "Competitor name",
      "positioning": "What they're known for",
      "content_pillars": ["Their main topics"],
      "posting_frequency": "estimate",
      "engagement_level": "low/medium/high",
      "strengths": ["What they do well"],
      "weaknesses": ["Gaps in their content"]
    }
  ],
  "white_space": ["Topics/angles NO competitor is covering well"],
  "crowded_topics": ["Topics everyone covers — hard to differentiate"],
  "audience_overlap": "Assessment of shared vs unique audiences",
  "differentiation_opportunities": ["Specific angles the user could own"]
}`;
}
