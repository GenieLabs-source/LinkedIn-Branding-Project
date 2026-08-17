import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJson } from "@/lib/ai/router";
import { searchMultiple } from "@/lib/ai/tavily";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { profileData, goal, country } = await request.json();

    if (!goal) {
      return NextResponse.json(
        { error: "Goal is required" },
        { status: 400 }
      );
    }

    const niche =
      (profileData?.headline as string) ||
      (profileData?.industry as string) ||
      goal;

    const userCountry = country || "global";
    const hasCountry = userCountry !== "global";

    const searchQueries = hasCountry
      ? [
          `top LinkedIn creators ${niche} ${userCountry} 2026`,
          `best ${niche} thought leaders ${userCountry}`,
          `${niche} influencers LinkedIn international`,
        ]
      : [
          `top LinkedIn creators ${niche} 2026`,
          `best ${niche} thought leaders content creators`,
          `${niche} influencers LinkedIn Twitter`,
        ];

    const searchResults = await searchMultiple(searchQueries, 5);

    const countryInstruction = hasCountry
      ? `IMPORTANT: The user is based in ${userCountry}. Prioritize competitors from ${userCountry} FIRST (list them at the top), then include international competitors. Label each competitor with their region.`
      : "";

    const result = await generateJson<{
      competitors: Array<{ name: string; why: string }>;
    }>({
      task: "research",
      system: `You are a competitive landscape researcher. Given web search results about a niche, identify real people who are prominent content creators and thought leaders in this space. Only include people you found evidence of in the search results. Return valid JSON only.`,
      prompt: `Based on these web search results, identify the top 8 content creators/thought leaders the user should study.

USER'S GOAL: "${goal}"
USER'S NICHE: "${niche}"
USER'S COUNTRY: "${userCountry}"

${countryInstruction}

WEB RESEARCH:
${searchResults.map((r) => `- "${r.title}" (${r.url})\n  ${r.content.slice(0, 300)}`).join("\n\n")}

Return JSON:
{
  "competitors": [
    { "name": "Full Name", "why": "Based in ${userCountry}. Why they are relevant to study" }
  ]
}

${hasCountry ? `List at least 3-4 competitors from ${userCountry} first, then 3-4 international competitors. In the "why" field, mention their country/region.` : ""}
Only include real people with actual evidence in the search results.`,
    });

    return NextResponse.json({ competitors: result.competitors });
  } catch (error) {
    console.error("Competitor suggestion error:", error);
    return NextResponse.json(
      { error: "Failed to suggest competitors" },
      { status: 500 }
    );
  }
}
