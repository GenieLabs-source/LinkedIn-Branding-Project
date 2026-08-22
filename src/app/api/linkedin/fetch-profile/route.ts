import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchFullProfile } from "@/lib/linkedin/firecrawl";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { linkedinUrl } = await request.json();

    if (!linkedinUrl || !linkedinUrl.includes("linkedin.com/in/")) {
      return NextResponse.json(
        { error: "Valid LinkedIn profile URL required" },
        { status: 400 }
      );
    }

    const fullProfile = await fetchFullProfile(linkedinUrl);

    const postTexts = fullProfile.recent_posts
      .map((p) => p.text)
      .filter((t): t is string => !!t && t.length > 20);

    await supabase
      .from("profiles")
      .update({
        full_name: fullProfile.full_name || user.user_metadata?.full_name,
        linkedin_headline: fullProfile.headline,
        linkedin_about: fullProfile.summary,
        linkedin_avatar_url: fullProfile.profile_pic_url,
        linkedin_raw_data: fullProfile,
        voice_samples: postTexts.length > 0 ? postTexts : undefined,
      })
      .eq("id", user.id);

    return NextResponse.json({
      success: true,
      profile: {
        full_name: fullProfile.full_name,
        headline: fullProfile.headline,
        experience_count: fullProfile.experiences.length,
        skills_count: fullProfile.skills.length,
        posts_fetched: fullProfile.recent_posts.length,
        follower_count: fullProfile.follower_count,
        recommendations_count: fullProfile.recommendations.length,
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch LinkedIn profile",
      },
      { status: 500 }
    );
  }
}
