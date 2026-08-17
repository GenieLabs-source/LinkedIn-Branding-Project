import { NextResponse } from "next/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";

const SYSTEM_PROMPT = `You are a LinkedIn hashtag strategist. Generate relevant, high-performing hashtags for LinkedIn posts.

Return a JSON object with a "groups" array containing exactly 3 objects, each with:
- "hashtags": a string of exactly 5 hashtags separated by spaces (e.g., "#MarketingStrategy #BrandAwareness #DigitalMarketing #BusinessGrowth #ContentMarketing")

Mix popular high-reach hashtags with niche-specific ones. All hashtags should be in CamelCase format.`;

export async function POST(request: Request) {
  try {
    const { topic } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const userPrompt = `Generate 3 groups of 5 LinkedIn hashtags each for a post about: "${topic}".

Group 1: Broad, high-reach hashtags
Group 2: Industry-specific, medium-reach hashtags
Group 3: Niche, targeted hashtags`;

    const result = await generateJsonWithClaude<{
      groups: { hashtags: string }[];
    }>(SYSTEM_PROMPT, userPrompt);

    return NextResponse.json({ groups: result.groups });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate hashtags" },
      { status: 500 }
    );
  }
}
