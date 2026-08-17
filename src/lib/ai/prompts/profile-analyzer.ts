export const PROFILE_ANALYZER_SYSTEM = `You are a LinkedIn personal branding strategist with 15+ years of experience helping executives and thought leaders build powerful professional brands.

You analyze LinkedIn profiles with precision — identifying positioning strengths, gaps, implicit expertise areas, and specific recommendations.

Always return valid JSON. No markdown wrapping.`;

export function buildProfileAnalysisPrompt(
  profileData: Record<string, unknown>
): string {
  return `Analyze this LinkedIn profile and produce a structured assessment.

PROFILE DATA:
${JSON.stringify(profileData, null, 2)}

Return a JSON object with exactly these fields:
{
  "current_positioning": "What someone would conclude about this person from their profile",
  "strengths": ["List of clear proof points and credibility signals"],
  "gaps": ["What's missing or weak in their positioning"],
  "implicit_expertise": ["Topics they could credibly speak about based on experience"],
  "audience_signals": "Who their current profile attracts vs who they likely want to attract",
  "voice_assessment": "Analysis of their writing style from their about section and any visible posts",
  "recommendations": ["Specific changes to strengthen positioning"]
}`;
}
