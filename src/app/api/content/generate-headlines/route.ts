import { NextResponse } from "next/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";

const SYSTEM_PROMPT = `You are an expert LinkedIn headline writer. Generate compelling, professional headlines that:
- Are under 220 characters
- Position the person as an authority
- Include relevant keywords for discoverability
- Use a clear value proposition
- Mix formats: achievement-based, niche-focused, mission-driven

Return a JSON object with a "headlines" array of exactly 8 strings.`;

export async function POST(request: Request) {
  try {
    const { role, expertise } = await request.json();

    if (!role) {
      return NextResponse.json(
        { error: "Role is required" },
        { status: 400 }
      );
    }

    const userPrompt = `Generate 8 LinkedIn headline options for someone with this role: "${role}"${expertise ? ` who specializes in: "${expertise}"` : ""}.

Include a variety: some concise (under 80 chars), some descriptive (up to 220 chars). Mix formats like "Role | Expertise | Result" and narrative styles.`;

    const result = await generateJsonWithClaude<{ headlines: string[] }>(
      SYSTEM_PROMPT,
      userPrompt
    );

    return NextResponse.json({ headlines: result.headlines });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate headlines" },
      { status: 500 }
    );
  }
}
