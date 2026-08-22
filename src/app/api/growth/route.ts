import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get("type");

  if (type === "snapshots") {
    const { data, error } = await supabase
      .from("growth_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("snapshot_date", { ascending: true })
      .limit(90);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ snapshots: data });
  }

  if (type === "tasks") {
    const { data, error } = await supabase
      .from("engagement_tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("due_date", { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ tasks: data });
  }

  if (type === "milestones") {
    const { data, error } = await supabase
      .from("milestones")
      .select("*")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ milestones: data });
  }

  if (type === "post-performance") {
    const { data, error } = await supabase
      .from("posts")
      .select("id, title, content, format, score, status, engagement_data, posted_at, created_at, image_url")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ posts: data });
  }

  const [snapshots, tasks, milestones, posts] = await Promise.all([
    supabase
      .from("growth_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("snapshot_date", { ascending: true })
      .limit(90),
    supabase
      .from("engagement_tasks")
      .select("*")
      .eq("user_id", user.id)
      .eq("completed", false)
      .order("priority", { ascending: true })
      .limit(10),
    supabase
      .from("milestones")
      .select("*")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("posts")
      .select("id, title, content, format, score, status, engagement_data, posted_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return NextResponse.json({
    snapshots: snapshots.data ?? [],
    tasks: tasks.data ?? [],
    milestones: milestones.data ?? [],
    posts: posts.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { action } = body;

  if (action === "add-snapshot") {
    const { followers_count, profile_views, post_impressions, engagement_rate, connection_count } =
      body;
    const { data, error } = await supabase
      .from("growth_snapshots")
      .upsert(
        {
          user_id: user.id,
          followers_count,
          profile_views,
          post_impressions,
          engagement_rate,
          connection_count,
          snapshot_date: new Date().toISOString().split("T")[0],
          source: "manual",
        },
        { onConflict: "user_id,snapshot_date" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ snapshot: data });
  }

  if (action === "add-task") {
    const { task_type, title, description, target_name, priority, due_date, recurring } = body;
    const { data, error } = await supabase
      .from("engagement_tasks")
      .insert({
        user_id: user.id,
        task_type,
        title,
        description,
        target_name,
        priority: priority || "medium",
        due_date: due_date || new Date().toISOString().split("T")[0],
        recurring: recurring || false,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ task: data });
  }

  if (action === "complete-task") {
    const { task_id } = body;
    const { error } = await supabase
      .from("engagement_tasks")
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq("id", task_id)
      .eq("user_id", user.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (action === "add-milestone") {
    const { title, description, target_value, metric_type, target_date } = body;
    const { data, error } = await supabase
      .from("milestones")
      .insert({
        user_id: user.id,
        title,
        description,
        target_value,
        metric_type,
        target_date,
        status: "in_progress",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ milestone: data });
  }

  if (action === "update-milestone") {
    const { milestone_id, current_value, status } = body;
    const update: Record<string, unknown> = {};
    if (current_value !== undefined) update.current_value = current_value;
    if (status) update.status = status;
    if (status === "completed") update.completed_at = new Date().toISOString();

    const { error } = await supabase
      .from("milestones")
      .update(update)
      .eq("id", milestone_id)
      .eq("user_id", user.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
