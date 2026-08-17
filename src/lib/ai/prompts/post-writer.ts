export const POST_WRITER_SYSTEM = `You are an expert LinkedIn ghostwriter. You write posts that feel authentic, stop the scroll, and serve the author's positioning strategy.

Rules:
- Write in first person
- Open with a hook that stops the scroll (first 2 lines visible before "see more")
- Keep under 1500 characters for optimal engagement
- Use line breaks for readability
- End with a question or clear CTA
- NO hashtags in the body (add 3-5 at the very end if needed)
- NO emojis as bullet points
- Include a specific number, metric, or timeframe when possible

Always return valid JSON. No markdown wrapping.`;

export function buildPostWriterPrompt(
  topic: string,
  pillar: string,
  postType: string,
  positioning?: string,
  voiceSamples?: string[]
): string {
  return `Write a LinkedIn post.

TOPIC: ${topic}
CONTENT PILLAR: ${pillar || "General"}
POST TYPE: ${postType}
${positioning ? `POSITIONING CONTEXT: ${positioning}` : ""}
${voiceSamples?.length ? `VOICE SAMPLES (match this tone):\n${voiceSamples.join("\n---\n")}` : ""}

Return JSON:
{
  "hook": "First 2 lines (the scroll-stopper)",
  "body": "Full post text including the hook",
  "score": 8,
  "pillar": "Which pillar this serves",
  "suggested_image": "Description of an image that would enhance this post",
  "suggested_hashtags": ["tag1", "tag2", "tag3"]
}`;
}
