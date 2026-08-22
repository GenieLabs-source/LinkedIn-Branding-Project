"use client";

import type { Profile } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Users, Briefcase, GraduationCap, Award, MapPin } from "lucide-react";

interface ProfileCardProps {
  profile: Profile;
}

interface RawProfileData {
  fetched_at?: string;
  full_name?: string;
  headline?: string;
  summary?: string;
  profile_pic_url?: string | null;
  banner_url?: string | null;
  follower_count?: number;
  connection_count?: number;
  city?: string;
  state?: string;
  country_full_name?: string;
  industry?: string;
  experiences?: { title?: string | null; company?: string | null }[];
  education?: { school?: string | null; degree_name?: string | null }[];
  skills?: string[];
  certifications?: unknown[];
  recommendations?: string[];
  recent_posts?: { text?: string | null }[];
}

function StatBadge({ icon: Icon, value, label }: { icon: React.ElementType; value: string | number; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      <span className="font-medium text-foreground">{typeof value === "number" ? value.toLocaleString() : value}</span>
      <span>{label}</span>
    </div>
  );
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const raw = profile.linkedin_raw_data as RawProfileData | null;
  const hasRichData = raw?.fetched_at;

  const name = hasRichData ? (raw.full_name || profile.full_name) : profile.full_name;
  const headline = hasRichData ? (raw.headline || profile.linkedin_headline) : profile.linkedin_headline;
  const avatarUrl = hasRichData ? (raw.profile_pic_url || profile.linkedin_avatar_url) : profile.linkedin_avatar_url;
  const location = hasRichData
    ? [raw.city, raw.state, raw.country_full_name].filter(Boolean).join(", ")
    : null;

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <User className="h-4 w-4 text-primary" />
          Your Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/20 text-lg text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-lg truncate">
              {name ?? "Unknown"}
            </p>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {headline ?? "No headline set"}
            </p>
            {location && (
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {location}
              </p>
            )}
          </div>
        </div>

        {hasRichData && (
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {raw.follower_count != null && raw.follower_count > 0 && (
              <StatBadge icon={Users} value={raw.follower_count} label="followers" />
            )}
            {raw.experiences && raw.experiences.length > 0 && (
              <StatBadge icon={Briefcase} value={raw.experiences.length} label="roles" />
            )}
            {raw.education && raw.education.length > 0 && (
              <StatBadge icon={GraduationCap} value={raw.education.length} label="education" />
            )}
            {raw.skills && raw.skills.length > 0 && (
              <StatBadge icon={Award} value={raw.skills.length} label="skills" />
            )}
          </div>
        )}

        {profile.linkedin_about && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {profile.linkedin_about}
          </p>
        )}

        {!profile.linkedin_about && hasRichData && raw.summary && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {raw.summary}
          </p>
        )}

        {profile.linkedin_url && (
          <Badge variant="outline" className="text-xs">
            {profile.linkedin_url.replace("https://", "").replace("www.", "")}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
