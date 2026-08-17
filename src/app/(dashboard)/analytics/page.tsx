"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingUp,
  Eye,
  Users,
  MessageCircle,
  Heart,
} from "lucide-react";

const STATS = [
  { label: "Profile Views", value: "--", change: null, icon: Eye },
  { label: "Post Impressions", value: "--", change: null, icon: TrendingUp },
  { label: "Engagement Rate", value: "--", change: null, icon: Heart },
  { label: "Followers", value: "--", change: null, icon: Users },
];

const RECENT_POSTS = [
  { title: "Connect LinkedIn to see real data", date: "--", impressions: "--", engagement: "--" },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Track your content performance and strategy alignment
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <Icon className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Impressions Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              <div className="text-center">
                <BarChart3 className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                <p>Connect LinkedIn to see impression trends</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Engagement Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              <div className="text-center">
                <Heart className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                <p>Connect LinkedIn to see engagement data</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Content Performance</CardTitle>
            <Badge variant="outline" className="text-xs">
              Last 30 days
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
              <span>Post</span>
              <span className="text-right">Date</span>
              <span className="text-right">Impressions</span>
              <span className="text-right">Engagement</span>
            </div>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <MessageCircle className="mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No posts tracked yet. Create and publish posts to see performance data here.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                LinkedIn OAuth integration coming soon for automatic tracking.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
