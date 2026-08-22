import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [postsRes, snapshotsRes, calendarRes] = await Promise.all([
    supabase
      .from("posts")
      .select("id, title, content, hook, score, status, format, pillar, posted_at, created_at, engagement_data")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("growth_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("snapshot_date", { ascending: true })
      .limit(90),
    supabase
      .from("content_calendar")
      .select("id, status, scheduled_date")
      .eq("user_id", user.id),
  ]);

  return (
    <AnalyticsDashboard
      posts={postsRes.data || []}
      snapshots={snapshotsRes.data || []}
      calendarEntries={calendarRes.data || []}
    />
  );
}
