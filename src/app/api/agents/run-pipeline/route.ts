import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runFullPipeline } from "@/lib/ai/agents/orchestrator";
import type { PostingDay } from "@/types";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { goal, competitorNames } = await request.json();

    if (!goal) {
      return NextResponse.json(
        { error: "Goal is required" },
        { status: 400 }
      );
    }

    // Fetch user profile from Supabase
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    const userProfile = (profile?.linkedin_raw_data as Record<string, unknown>) || {
      full_name: profile?.full_name || user.user_metadata?.full_name || "User",
      headline: profile?.linkedin_headline || "",
      summary: profile?.linkedin_about || "",
    };

    const userPosts: string[] = (profile?.voice_samples as string[]) || [];

    const postingSchedule: PostingDay[] =
      (profile?.posting_schedule as PostingDay[]) || [
        { day: "monday", enabled: true, time: "09:00" },
        { day: "tuesday", enabled: true, time: "09:00" },
        { day: "wednesday", enabled: true, time: "09:00" },
        { day: "thursday", enabled: true, time: "09:00" },
        { day: "friday", enabled: true, time: "09:00" },
        { day: "saturday", enabled: false, time: "09:00" },
        { day: "sunday", enabled: false, time: "09:00" },
      ];

    // Log agent run start
    const { data: agentRun } = await supabase
      .from("agent_runs")
      .insert({
        user_id: user.id,
        agent_name: "full-pipeline",
        phase: "starting",
        status: "running",
      })
      .select("id")
      .single();

    const startTime = Date.now();

    // Run the full pipeline
    const result = await runFullPipeline({
      userId: user.id,
      userProfile,
      userPosts,
      goal,
      competitorNames: competitorNames || [],
      postingSchedule,
    });

    // Save voice profile
    await supabase
      .from("profiles")
      .update({
        voice_profile: result.voiceProfile,
        content_pillars: result.pillars,
        content_plan: {
          four_week_plan: [
            {
              week: 1,
              theme: "AI-generated content plan",
              posts: result.calendar.map((c) => ({
                day: c.day,
                pillar: c.brief.pillar,
                type: c.brief.angle,
                format: c.format,
                topic: c.brief.topic,
                hook_idea: c.brief.hook_direction,
                why: c.format_rationale,
                research_source: "",
                format_rationale: c.format_rationale,
              })),
            },
          ],
        },
      })
      .eq("id", user.id);

    // Save research pack
    await supabase.from("research_packs").insert({
      user_id: user.id,
      search_queries: result.research.map((r) => r.title),
      results: result.research,
      source_count: result.research.length,
    });

    // Save calendar entries
    const today = new Date();
    const dayMap: Record<string, number> = {
      monday: 1, tuesday: 2, wednesday: 3, thursday: 4,
      friday: 5, saturday: 6, sunday: 0,
    };

    for (const entry of result.calendar) {
      const targetDay = dayMap[entry.day.toLowerCase()] ?? 1;
      const currentDay = today.getDay();
      const daysUntil = (targetDay - currentDay + 7) % 7 || 7;
      const scheduledDate = new Date(today);
      scheduledDate.setDate(today.getDate() + daysUntil);

      await supabase.from("content_calendar").insert({
        user_id: user.id,
        scheduled_date: scheduledDate.toISOString().split("T")[0],
        bucket: entry.brief.pillar,
        format: entry.format,
        brief: entry.brief,
        status: "planned",
        format_rationale: entry.format_rationale,
      });
    }

    // Save generated posts
    for (const post of result.posts) {
      await supabase.from("posts").insert({
        user_id: user.id,
        title: post.brief.topic,
        content: post.writeResult.finalDraft.body,
        hook: post.writeResult.finalDraft.hook,
        pillar: post.brief.pillar,
        post_type: post.brief.angle,
        format: post.format,
        score: post.writeResult.finalScore.overall,
        score_history: post.writeResult.scoreHistory,
        status: post.writeResult.approved ? "review" : "draft",
        image_description: post.writeResult.finalDraft.image_description,
        image_url: post.visual?.imageUrl || null,
        video_url: post.visual?.videoUrl || null,
        bucket: post.brief.pillar,
        research_sources: post.brief.key_data_points.map((d) => ({
          title: d,
          url: "",
          relevance: "Key data point from research",
        })),
      });
    }

    // Update agent run
    if (agentRun?.id) {
      await supabase
        .from("agent_runs")
        .update({
          status: "completed",
          phase: "done",
          duration_ms: Date.now() - startTime,
          output_summary: `Generated ${result.posts.length} posts, ${result.pillars.length} pillars, ${result.research.length} research sources`,
        })
        .eq("id", agentRun.id);
    }

    return NextResponse.json({
      success: true,
      summary: {
        voiceProfile: result.voiceProfile,
        pillars: result.pillars,
        calendarEntries: result.calendar.length,
        postsGenerated: result.posts.length,
        postsApproved: result.posts.filter((p) => p.writeResult.approved).length,
        researchSources: result.research.length,
      },
    });
  } catch (error) {
    console.error("Pipeline error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Pipeline execution failed",
      },
      { status: 500 }
    );
  }
}
