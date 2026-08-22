"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingUp,
  FileText,
  Star,
  Calendar,
  Target,
  Users,
  Eye,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface PostData {
  id: string;
  title: string | null;
  content: string | null;
  hook: string | null;
  score: number | null;
  status: string;
  format: string;
  pillar: string | null;
  posted_at: string | null;
  created_at: string;
  engagement_data: Record<string, unknown> | null;
}

interface SnapshotData {
  id: string;
  followers_count: number | null;
  profile_views: number | null;
  post_impressions: number | null;
  engagement_rate: number | null;
  posts_published: number;
  snapshot_date: string;
}

interface CalendarData {
  id: string;
  status: string;
  scheduled_date: string;
}

interface AnalyticsDashboardProps {
  posts: PostData[];
  snapshots: SnapshotData[];
  calendarEntries: CalendarData[];
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {sub && (
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            )}
          </div>
          <Icon className="h-8 w-8 text-muted-foreground/30" />
        </div>
      </CardContent>
    </Card>
  );
}

export function AnalyticsDashboard({
  posts,
  snapshots,
  calendarEntries,
}: AnalyticsDashboardProps) {
  const stats = useMemo(() => {
    const totalPosts = posts.length;
    const publishedPosts = posts.filter((p) => p.status === "posted").length;
    const scoredPosts = posts.filter((p) => p.score != null);
    const avgScore =
      scoredPosts.length > 0
        ? Math.round(
            scoredPosts.reduce((s, p) => s + (p.score || 0), 0) /
              scoredPosts.length
          )
        : 0;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const postsThisMonth = posts.filter(
      (p) => new Date(p.created_at) >= thirtyDaysAgo
    ).length;

    const calendarPlanned = calendarEntries.length;
    const calendarCompleted = calendarEntries.filter(
      (c) => c.status === "posted" || c.status === "draft_ready"
    ).length;
    const completionRate =
      calendarPlanned > 0
        ? Math.round((calendarCompleted / calendarPlanned) * 100)
        : 0;

    const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

    return {
      totalPosts,
      publishedPosts,
      avgScore,
      postsThisMonth,
      completionRate,
      calendarPlanned,
      latestSnapshot,
    };
  }, [posts, snapshots, calendarEntries]);

  const scoreOverTime = useMemo(() => {
    const scored = posts
      .filter((p) => p.score != null)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      )
      .slice(-20);

    return scored.map((p, i) => ({
      name: `#${i + 1}`,
      score: Math.round(p.score || 0),
      label: (p.hook || p.title || p.content || "").slice(0, 30),
    }));
  }, [posts]);

  const pillarBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of posts) {
      const pillar = p.pillar || "Uncategorized";
      counts[pillar] = (counts[pillar] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [posts]);

  const growthData = useMemo(() => {
    return snapshots.map((s) => ({
      date: new Date(s.snapshot_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      followers: s.followers_count || 0,
      views: s.profile_views || 0,
      impressions: s.post_impressions || 0,
    }));
  }, [snapshots]);

  const hasGrowthData = growthData.length > 0;
  const hasScoreData = scoreOverTime.length > 0;
  const hasPillarData = pillarBreakdown.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Track your content performance and growth
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Posts"
          value={stats.totalPosts}
          sub={`${stats.publishedPosts} published`}
          icon={FileText}
        />
        <StatCard
          label="Avg. Score"
          value={stats.avgScore > 0 ? `${stats.avgScore}/100` : "--"}
          sub={stats.avgScore > 0 ? "across scored posts" : "no scored posts yet"}
          icon={Star}
        />
        <StatCard
          label="This Month"
          value={stats.postsThisMonth}
          sub="posts created"
          icon={TrendingUp}
        />
        <StatCard
          label="Calendar Completion"
          value={stats.calendarPlanned > 0 ? `${stats.completionRate}%` : "--"}
          sub={
            stats.calendarPlanned > 0
              ? `${stats.calendarPlanned} planned`
              : "no calendar entries"
          }
          icon={Calendar}
        />
      </div>

      {stats.latestSnapshot && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Followers"
            value={
              stats.latestSnapshot.followers_count?.toLocaleString() || "--"
            }
            sub={`as of ${new Date(stats.latestSnapshot.snapshot_date).toLocaleDateString()}`}
            icon={Users}
          />
          <StatCard
            label="Profile Views"
            value={
              stats.latestSnapshot.profile_views?.toLocaleString() || "--"
            }
            icon={Eye}
          />
          <StatCard
            label="Post Impressions"
            value={
              stats.latestSnapshot.post_impressions?.toLocaleString() || "--"
            }
            icon={BarChart3}
          />
          <StatCard
            label="Engagement Rate"
            value={
              stats.latestSnapshot.engagement_rate != null
                ? `${stats.latestSnapshot.engagement_rate}%`
                : "--"
            }
            icon={Target}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Post Scores Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {hasScoreData ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={scoreOverTime}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="name"
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(value) => [`${value}/100`, "Score"]}
                  />
                  <Bar
                    dataKey="score"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                  <p>Generate posts to see score trends</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Follower Growth</CardTitle>
          </CardHeader>
          <CardContent>
            {hasGrowthData ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={growthData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="date"
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="followers"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary) / 0.15)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                <div className="text-center">
                  <Users className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                  <p>
                    Add growth snapshots from the{" "}
                    <a href="/growth" className="text-primary underline">
                      Growth
                    </a>{" "}
                    page to see trends
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Content by Pillar</CardTitle>
          </CardHeader>
          <CardContent>
            {hasPillarData ? (
              <div className="space-y-3">
                {pillarBreakdown.map((p) => {
                  const pct =
                    posts.length > 0
                      ? Math.round((p.count / posts.length) * 100)
                      : 0;
                  return (
                    <div key={p.name} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate max-w-[200px]">
                          {p.name}
                        </span>
                        <span className="text-muted-foreground">
                          {p.count} post{p.count !== 1 ? "s" : ""} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-[160px] items-center justify-center text-sm text-muted-foreground">
                No content pillar data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Posts</CardTitle>
              <Badge variant="outline" className="text-xs">
                Last 10
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {posts.length > 0 ? (
              <div className="space-y-3">
                {posts.slice(0, 10).map((post) => {
                  const preview = (
                    post.hook ||
                    post.title ||
                    (post.content || "").slice(0, 60)
                  ).slice(0, 60);
                  return (
                    <div
                      key={post.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm truncate">{preview}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}
                          {post.pillar && ` · ${post.pillar}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {post.score != null && (
                          <Badge
                            variant={
                              (post.score as number) >= 70
                                ? "default"
                                : "secondary"
                            }
                            className="text-xs"
                          >
                            {Math.round(post.score as number)}
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="text-xs capitalize"
                        >
                          {post.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-[160px] items-center justify-center text-sm text-muted-foreground">
                No posts yet — create your first post to see performance data
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
