"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThumbsUp, MessageCircle, Repeat2, Send } from "lucide-react";

interface LinkedInPreviewProps {
  content: string;
  authorName: string;
  authorHeadline: string;
  authorAvatar?: string | null;
}

export function LinkedInPreview({
  content,
  authorName,
  authorHeadline,
  authorAvatar,
}: LinkedInPreviewProps) {
  const initials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const lines = content.split("\n");
  const isLong = lines.length > 5 || content.length > 300;

  return (
    <div className="rounded-lg border border-border bg-card p-4 max-w-[520px]">
      {/* Author header */}
      <div className="flex items-start gap-3 mb-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={authorAvatar ?? undefined} />
          <AvatarFallback className="bg-blue-600 text-white text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{authorName}</p>
          <p className="text-xs text-muted-foreground truncate">
            {authorHeadline}
          </p>
          <p className="text-xs text-muted-foreground">Just now</p>
        </div>
      </div>

      {/* Post content */}
      <div className="whitespace-pre-wrap text-sm leading-relaxed break-words">
        {isLong ? (
          <>
            {lines.slice(0, 3).join("\n")}
            <span className="text-muted-foreground cursor-pointer">
              {" "}
              ...see more
            </span>
          </>
        ) : (
          content
        )}
      </div>

      {/* Engagement bar */}
      <div className="mt-4 border-t border-border pt-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>0 reactions</span>
          <span>0 comments</span>
        </div>
        <div className="flex justify-between border-t border-border pt-1">
          {[
            { icon: ThumbsUp, label: "Like" },
            { icon: MessageCircle, label: "Comment" },
            { icon: Repeat2, label: "Repost" },
            { icon: Send, label: "Send" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground rounded hover:bg-muted transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
