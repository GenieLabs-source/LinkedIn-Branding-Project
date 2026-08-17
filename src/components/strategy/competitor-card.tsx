"use client";

import type { Competitor } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface CompetitorCardProps {
  competitor: Competitor;
}

export function CompetitorCard({ competitor }: CompetitorCardProps) {
  const analysis = competitor.analysis;
  const initials = competitor.name
    ? competitor.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const engagementIcon = {
    high: <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />,
    medium: <Minus className="h-3.5 w-3.5 text-amber-400" />,
    low: <TrendingDown className="h-3.5 w-3.5 text-red-400" />,
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-muted text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm truncate">
              {competitor.name ?? "Unknown"}
            </CardTitle>
            <p className="text-xs text-muted-foreground truncate">
              {competitor.headline ?? ""}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {analysis && (
          <>
            <p className="text-xs text-muted-foreground">
              {analysis.positioning}
            </p>
            <div className="flex items-center gap-2">
              {engagementIcon[analysis.engagement_level as keyof typeof engagementIcon] ??
                engagementIcon.medium}
              <span className="text-xs capitalize text-muted-foreground">
                {analysis.engagement_level} engagement
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {analysis.content_pillars?.slice(0, 3).map((pillar, i) => (
                <Badge key={i} variant="secondary" className="text-xs font-normal">
                  {pillar}
                </Badge>
              ))}
            </div>
          </>
        )}
        {!analysis && (
          <p className="text-xs text-muted-foreground italic">
            Analysis pending...
          </p>
        )}
      </CardContent>
    </Card>
  );
}
