"use client";

import type { Competitor } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage, AvatarBadge } from "@/components/ui/avatar";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface CompetitorCardProps {
  competitor: Competitor;
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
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

  const avatarUrl =
    (competitor.linkedin_raw_data as Record<string, any>)?.avatar_url ||
    (competitor.linkedin_raw_data as Record<string, any>)?.profilePicture ||
    (competitor.linkedin_raw_data as Record<string, any>)?.photo_url ||
    null;

  const engagementIcon = {
    high: <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />,
    medium: <Minus className="h-3.5 w-3.5 text-amber-400" />,
    low: <TrendingDown className="h-3.5 w-3.5 text-red-400" />,
  };

  const avatarContent = (
    <Avatar className="h-10 w-10 shrink-0">
      {avatarUrl && <AvatarImage src={avatarUrl} alt={competitor.name ?? ""} />}
      <AvatarFallback className="bg-muted text-sm">{initials}</AvatarFallback>
      <AvatarBadge className="bg-[#0A66C2] text-white">
        <LinkedInIcon className="h-2 w-2" />
      </AvatarBadge>
    </Avatar>
  );

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          {competitor.linkedin_url ? (
            <a
              href={competitor.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 transition-opacity hover:opacity-80"
              title={`View ${competitor.name ?? "competitor"} on LinkedIn`}
            >
              {avatarContent}
            </a>
          ) : (
            avatarContent
          )}
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm truncate">
              {competitor.linkedin_url ? (
                <a
                  href={competitor.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0A66C2] transition-colors"
                >
                  {competitor.name ?? "Unknown"}
                </a>
              ) : (
                competitor.name ?? "Unknown"
              )}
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
