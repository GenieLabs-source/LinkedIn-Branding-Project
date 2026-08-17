import { NextResponse } from "next/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";

const SYSTEM_PROMPT = `You are an expert LinkedIn content writer. Generate a high-quality LinkedIn post that:
- Opens with a scroll-stopping hook
- Uses short paragraphs (1-2 sentences)
- Includes actionable insights
- Ends with a conversation-starting question or CTA
- Feels authentic and professional, not generic
- Is 150-300 words long

Return a JSON object with a "post" string containing the full post text.`;

export async function POST(request: Request) {
  try {
    const { topic, useEmojis } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const userPrompt = `Write a LinkedIn post about: "${topic}".

${useEmojis ? "Include relevant emojis throughout the post to make it more engaging." : "Do NOT include any emojis."}

Write in a conversational yet professional tone. Use line breaks between paragraphs for readability.`;

    const result = await generateJsonWithClaude<{ post: string }>(
      SYSTEM_PROMPT,
      userPrompt
    );

    return NextResponse.json({ post: result.post });
  } catch (error) {
    console.error("Post generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate post", details: String(error) },
      { status: 500 }
    );
  }
}
