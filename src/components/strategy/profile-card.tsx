"use client";

import type { Profile } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const initials = profile.full_name
    ? profile.full_name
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
            <AvatarImage src={profile.linkedin_avatar_url ?? undefined} />
            <AvatarFallback className="bg-primary/20 text-lg text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-lg truncate">
              {profile.full_name ?? "Unknown"}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              {profile.linkedin_headline ?? "No headline set"}
            </p>
          </div>
        </div>
        {profile.linkedin_about && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {profile.linkedin_about}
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
