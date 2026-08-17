"use client";

import type { ContentPlan, ContentPillar } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";

interface ContentCalendarProps {
  plan: ContentPlan;
  pillars: ContentPillar[];
}

const pillarColorMap: Record<string, string> = {};
const colorClasses = [
  "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "bg-amber-500/15 text-amber-400 border-amber-500/30",
  "bg-violet-500/15 text-violet-400 border-violet-500/30",
  "bg-rose-500/15 text-rose-400 border-rose-500/30",
  "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
];

function getPillarColor(pillarName: string, allPillars: ContentPillar[]): string {
  if (!pillarColorMap[pillarName]) {
    const idx = allPillars.findIndex(
      (p) => p.name.toLowerCase() === pillarName.toLowerCase()
    );
    pillarColorMap[pillarName] = colorClasses[idx >= 0 ? idx % colorClasses.length : 0];
  }
  return pillarColorMap[pillarName];
}

export function ContentCalendarView({ plan, pillars }: ContentCalendarProps) {
  if (!plan?.four_week_plan?.length) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="h-5 w-5 text-primary" />
          4-Week Content Plan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {plan.four_week_plan.map((week) => (
            <div key={week.week}>
              <div className="mb-3 flex items-center gap-2">
                <span className="text-sm font-semibold">Week {week.week}</span>
                <span className="text-xs text-muted-foreground">
                  &mdash; {week.theme}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {week.posts.map((post, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border/50 bg-card/50 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        {post.day}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${getPillarColor(post.pillar, pillars)}`}
                      >
                        {post.pillar}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium leading-snug">
                      {post.topic}
                    </p>
                    <p className="text-xs text-muted-foreground italic">
                      &ldquo;{post.hook_idea}&rdquo;
                    </p>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {post.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
