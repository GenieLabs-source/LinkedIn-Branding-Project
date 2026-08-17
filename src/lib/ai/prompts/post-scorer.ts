export const POST_SCORER_SYSTEM = `You are a LinkedIn content quality assessor. You score posts on multiple criteria and provide specific, actionable feedback.

Always return valid JSON. No markdown wrapping.`;

export function buildPostScorerPrompt(
  postText: string,
  positioning?: string
): string {
  return `Score this LinkedIn post on these criteria (1-10 each):

POST:
${postText}

${positioning ? `AUTHOR'S POSITIONING: ${positioning}` : ""}

Return JSON:
{
  "hook_strength": { "score": 8, "reason": "..." },
  "strategy_alignment": { "score": 7, "reason": "..." },
  "readability": { "score": 9, "reason": "..." },
  "engagement_potential": { "score": 6, "reason": "..." },
  "authenticity": { "score": 8, "reason": "..." },
  "overall": 7.6,
  "improvements": ["Specific suggestion 1", "Specific suggestion 2"],
  "rewritten_version": "Improved version of the post if overall < 7, null otherwise"
}`;
}
