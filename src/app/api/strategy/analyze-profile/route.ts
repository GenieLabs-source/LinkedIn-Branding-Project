import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";
import {
  PROFILE_ANALYZER_SYSTEM,
  buildProfileAnalysisPrompt,
} from "@/lib/ai/prompts/profile-analyzer";
import {
  STRATEGY_GENERATOR_SYSTEM,
  buildStrategyPrompt,
} from "@/lib/ai/prompts/strategy-generator";
import type { ProfileAnalysis, GeneratedStrategy } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { linkedinUrl, goal } = await request.json();

    if (!linkedinUrl || !goal) {
      return NextResponse.json(
        { error: "LinkedIn URL and goal are required" },
        { status: 400 }
      );
    }

    // Fetch existing profile data (no scraping)
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    const userProfileData = (profile?.linkedin_raw_data as Record<string, unknown>) || {
      full_name: profile?.full_name || user.user_metadata?.full_name || "User",
      headline: profile?.linkedin_headline || "",
      summary: profile?.linkedin_about || "",
      linkedin_url: linkedinUrl,
    };

    // Analyze user profile with Claude
    const profileAnalysis = await generateJsonWithClaude<ProfileAnalysis>(
      PROFILE_ANALYZER_SYSTEM,
      buildProfileAnalysisPrompt(userProfileData)
    );

    // Generate full strategy
    const strategy = await generateJsonWithClaude<GeneratedStrategy>(
      STRATEGY_GENERATOR_SYSTEM,
      buildStrategyPrompt(
        profileAnalysis as unknown as Record<string, unknown>,
        {},
        goal
      )
    );

    // Save strategy to profile
    await supabase.from("profiles").update({
      positioning_doc: {
        positioning_statement: strategy.positioning_statement,
        tagline: strategy.tagline,
        target_audience: strategy.target_audience,
        content_mix: strategy.content_mix,
        differentiation: strategy.differentiation,
        manual_actions: strategy.manual_actions,
        automated_actions: strategy.automated_actions,
      },
      content_pillars: strategy.content_pillars,
      content_plan: { four_week_plan: strategy.four_week_plan },
    }).eq("id", user.id);

    return NextResponse.json({ success: true, strategy });
  } catch (error) {
    console.error("Strategy generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Strategy generation failed" },
      { status: 500 }
    );
  }
}
