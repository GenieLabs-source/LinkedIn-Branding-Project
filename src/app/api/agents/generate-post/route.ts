import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSinglePost } from "@/lib/ai/agents/orchestrator";
import type { CalendarBrief, PostFormat, VoiceProfile, ResearchSource } from "@/types";

export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { brief, format, calendarEntryId } = (await request.json()) as {
      brief: CalendarBrief;
      format: PostFormat;
      calendarEntryId?: string;
    };

    if (!brief || !format) {
      return NextResponse.json(
        { error: "Brief and format are required" },
        { status: 400 }
      );
    }

    // Fetch voice profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("voice_profile")
      .eq("id", user.id)
      .single();

    const voiceProfile = profile?.voice_profile as VoiceProfile | null;
    if (!voiceProfile) {
      return NextResponse.json(
        { error: "Voice profile not found. Run the full pipeline first." },
        { status: 400 }
      );
    }

    // Fetch research sources if calendar entry exists
    let researchSources: ResearchSource[] = [];
    if (calendarEntryId) {
      const { data: entry } = await supabase
        .from("content_calendar")
        .select("research_backing")
        .eq("id", calendarEntryId)
        .single();

      researchSources = (entry?.research_backing as ResearchSource[]) || [];
    }

    const result = await generateSinglePost(
      brief,
      format,
      voiceProfile,
      researchSources
    );

    // Save to posts table
    const { data: post } = await supabase
      .from("posts")
      .insert({
        user_id: user.id,
        title: brief.topic,
        content: result.writeResult.finalDraft.body,
        hook: result.writeResult.finalDraft.hook,
        pillar: brief.pillar,
        post_type: brief.angle,
        format,
        score: result.writeResult.finalScore.overall,
        score_history: result.writeResult.scoreHistory,
        status: result.writeResult.approved ? "review" : "draft",
        image_description: result.writeResult.finalDraft.image_description,
        carousel_data: result.writeResult.finalDraft.carousel_slides || null,
        bucket: brief.pillar,
      })
      .select("id")
      .single();

    // Link to calendar entry
    if (calendarEntryId && post?.id) {
      await supabase
        .from("content_calendar")
        .update({
          post_id: post.id,
          status: result.writeResult.approved ? "draft_ready" : "planned",
        })
        .eq("id", calendarEntryId);
    }

    // Update with visual URLs if generated
    if (post?.id && result.visual) {
      await supabase
        .from("posts")
        .update({
          image_url: result.visual.imageUrl || null,
          video_url: result.visual.videoUrl || null,
        })
        .eq("id", post.id);
    }

    return NextResponse.json({
      success: true,
      postId: post?.id,
      draft: result.writeResult.finalDraft,
      score: result.writeResult.finalScore,
      rounds: result.writeResult.rounds,
      approved: result.writeResult.approved,
      visual: result.visual,
      repurposed: result.repurposed,
    });
  } catch (error) {
    console.error("Single post generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Post generation failed",
      },
      { status: 500 }
    );
  }
}
