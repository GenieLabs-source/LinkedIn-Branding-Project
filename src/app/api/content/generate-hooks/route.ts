import { NextResponse } from "next/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";

const SYSTEM_PROMPT = `You are an expert LinkedIn copywriter specializing in scroll-stopping opening lines (hooks). Generate hooks that:
- Create curiosity or tension in the first line
- Make people click "see more"
- Use proven hook frameworks: contrarian, story-based, data-driven, question, confession
- Are authentic and not clickbait
- Work for professional B2B audiences

Return a JSON object with a "hooks" array of exactly 8 strings. Each hook should be 1-3 lines maximum.`;

export async function POST(request: Request) {
  try {
    const { topic } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const userPrompt = `Generate 8 LinkedIn opening hooks for a post about: "${topic}".

Include variety:
1. A contrarian/unpopular opinion hook
2. A "I did X and here's what happened" story hook
3. A data/statistic hook
4. A provocative question hook
5. A personal confession/vulnerability hook
6. A "most people get X wrong" hook
7. A bold prediction hook
8. A "stop doing X" direct hook`;

    const result = await generateJsonWithClaude<{ hooks: string[] }>(
      SYSTEM_PROMPT,
      userPrompt
    );

    return NextResponse.json({ hooks: result.hooks });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate hooks" },
      { status: 500 }
    );
  }
}
