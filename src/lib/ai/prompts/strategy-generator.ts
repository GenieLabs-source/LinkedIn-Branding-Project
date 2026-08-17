export const STRATEGY_GENERATOR_SYSTEM = `You are a senior brand strategist building LinkedIn content strategies. You combine profile analysis, competitive intelligence, and user goals to create actionable positioning and content plans.

Your strategies are specific, not generic. Every recommendation ties back to the user's unique position in their market.

Always return valid JSON. No markdown wrapping.`;

export function buildStrategyPrompt(
  profileAnalysis: Record<string, unknown>,
  competitorAnalysis: Record<string, unknown>,
  userGoal: string
): string {
  return `Generate a comprehensive LinkedIn content strategy.

USER ANALYSIS:
${JSON.stringify(profileAnalysis, null, 2)}

COMPETITOR LANDSCAPE:
${JSON.stringify(competitorAnalysis, null, 2)}

USER'S GOAL: "${userGoal}"

Return a JSON object with exactly these fields:
{
  "positioning_statement": "In one sentence, what this person should be known for",
  "tagline": "A punchy LinkedIn headline suggestion",
  "target_audience": {
    "primary": "Who they're trying to reach",
    "pain_points": ["What keeps this audience up at night"],
    "where_they_are": "Career stage, company type, etc."
  },
  "content_pillars": [
    {
      "name": "Pillar name",
      "description": "What this pillar covers",
      "why": "Why this serves the positioning",
      "example_topics": ["3-5 specific post topics"],
      "content_ratio": "percentage of total content (e.g. 30%)",
      "color": "a hex color for UI display"
    }
  ],
  "content_mix": {
    "stories": "percentage",
    "data": "percentage",
    "contrarian": "percentage",
    "howto": "percentage",
    "engagement": "percentage"
  },
  "differentiation": "The ONE thing that makes this person's content different from competitors",
  "four_week_plan": [
    {
      "week": 1,
      "theme": "Week theme",
      "posts": [
        {
          "day": "Monday",
          "pillar": "Which pillar",
          "type": "story/data/contrarian/howto",
          "topic": "Specific topic",
          "hook_idea": "Opening line concept",
          "why": "How this serves the strategy"
        }
      ]
    }
  ],
  "manual_actions": ["Things the user must do themselves"],
  "automated_actions": ["Things the system handles"]
}`;
}
