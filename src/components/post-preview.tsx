"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ThumbsUp,
  MessageCircle,
  Repeat2,
  Send,
  ChevronLeft,
  ChevronRight,
  Play,
  Globe,
  MoreHorizontal,
  Image as ImageIcon,
  Copy,
  Check,
} from "lucide-react";

interface PostPreviewProps {
  authorName: string;
  authorHeadline?: string;
  authorAvatar?: string | null;
  hook: string;
  body: string;
  format: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  carouselSlides?: Array<{ headline: string; body: string }> | null;
  hashtags?: string[];
  score?: number | null;
  reelScript?: {
    hook: string;
    body: string;
    cta: string;
    visual_notes: string;
  } | null;
  pollQuestion?: string;
  pollOptions?: string[];
  className?: string;
}

export function PostPreview({
  authorName,
  authorHeadline,
  authorAvatar,
  hook,
  body,
  format,
  imageUrl,
  videoUrl,
  carouselSlides,
  hashtags,
  score,
  reelScript,
  className,
}: PostPreviewProps) {
  const [expanded, setExpanded] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const truncatedBody = body.length > 300 && !expanded;
  const displayText = truncatedBody ? body.slice(0, 300) : body;

  function copyPost() {
    navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className={cn(
        "w-full max-w-[520px] rounded-lg border bg-card text-card-foreground shadow-sm",
        className
      )}
    >
      {/* Author header */}
      <div className="flex items-start gap-3 p-4 pb-2">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/20 text-lg font-bold text-primary">
          {authorAvatar ? (
            <img
              src={authorAvatar}
              alt=""
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            authorName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">{authorName}</p>
          {authorHeadline && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {authorHeadline}
            </p>
          )}
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <span>Just now</span>
            <span>·</span>
            <Globe className="h-3 w-3" />
          </div>
        </div>
        <div className="flex items-center gap-1">
          {score != null && (
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                score >= 7
                  ? "border-green-500/30 text-green-400"
                  : score >= 5
                    ? "border-yellow-500/30 text-yellow-400"
                    : "border-red-500/30 text-red-400"
              )}
            >
              {score}/10
            </Badge>
          )}
          <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {/* Post text */}
      <div className="px-4 pb-3">
        <div className="whitespace-pre-wrap text-sm leading-relaxed">
          {displayText}
          {truncatedBody && (
            <button
              onClick={() => setExpanded(true)}
              className="ml-1 text-muted-foreground hover:text-foreground hover:underline"
            >
              ...see more
            </button>
          )}
        </div>
        {hashtags && hashtags.length > 0 && (
          <p className="mt-2 text-sm text-primary/70">
            {hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}
          </p>
        )}
      </div>

      {/* Visual content based on format */}
      {format === "image" && imageUrl && (
        <div className="relative aspect-[1.91/1] w-full overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt="Post image"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {format === "carousel" && carouselSlides && carouselSlides.length > 0 && (
        <CarouselPreview
          slides={carouselSlides}
          coverImageUrl={imageUrl}
          currentIndex={carouselIndex}
          onIndexChange={setCarouselIndex}
        />
      )}

      {format === "reel" && (
        <div className="relative aspect-[9/16] max-h-[400px] w-full overflow-hidden bg-zinc-900">
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              className="h-full w-full object-contain"
              poster={imageUrl || undefined}
            />
          ) : imageUrl ? (
            <>
              <img
                src={imageUrl}
                alt="Reel thumbnail"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90">
                  <Play className="h-8 w-8 text-zinc-900" />
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-zinc-400">
              <Play className="h-12 w-12" />
              <p className="text-sm">Video will be generated</p>
            </div>
          )}
          {reelScript && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <p className="text-xs text-white/90">
                {reelScript.visual_notes}
              </p>
            </div>
          )}
        </div>
      )}

      {format === "image" && !imageUrl && (
        <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-muted/50">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <ImageIcon className="h-8 w-8" />
            <p className="text-xs">Image will be generated</p>
          </div>
        </div>
      )}

      {/* Engagement bar */}
      <div className="border-t px-4 py-1">
        <div className="flex items-center justify-between">
          {[
            { icon: ThumbsUp, label: "Like" },
            { icon: MessageCircle, label: "Comment" },
            { icon: Repeat2, label: "Repost" },
            { icon: Send, label: "Send" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent"
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Copy button */}
      <div className="border-t px-4 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs"
          onClick={copyPost}
        >
          {copied ? (
            <>
              <Check className="mr-1.5 h-3.5 w-3.5 text-green-400" />
              Copied to clipboard
            </>
          ) : (
            <>
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Copy post text
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function CarouselPreview({
  slides,
  coverImageUrl,
  currentIndex,
  onIndexChange,
}: {
  slides: Array<{ headline: string; body: string }>;
  coverImageUrl?: string | null;
  currentIndex: number;
  onIndexChange: (i: number) => void;
}) {
  const COLORS = [
    "from-blue-600 to-blue-800",
    "from-violet-600 to-violet-800",
    "from-emerald-600 to-emerald-800",
    "from-amber-600 to-amber-800",
    "from-rose-600 to-rose-800",
    "from-cyan-600 to-cyan-800",
    "from-indigo-600 to-indigo-800",
  ];

  return (
    <div className="relative">
      <div className="aspect-square w-full overflow-hidden bg-muted">
        {currentIndex === 0 && coverImageUrl ? (
          <div className="relative h-full w-full">
            <img
              src={coverImageUrl}
              alt="Carousel cover"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-8">
              <h2 className="text-2xl font-bold text-white">
                {slides[0].headline}
              </h2>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-10 text-white",
              COLORS[currentIndex % COLORS.length]
            )}
          >
            <div className="max-w-sm text-center">
              <h3 className="mb-4 text-2xl font-bold leading-tight">
                {slides[currentIndex]?.headline}
              </h3>
              <p className="text-base leading-relaxed opacity-90">
                {slides[currentIndex]?.body}
              </p>
            </div>
            <div className="absolute bottom-4 right-4 text-sm font-medium opacity-60">
              {currentIndex + 1} / {slides.length}
            </div>
          </div>
        )}
      </div>

      {/* Navigation arrows */}
      {currentIndex > 0 && (
        <button
          onClick={() => onIndexChange(currentIndex - 1)}
          className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {currentIndex < slides.length - 1 && (
        <button
          onClick={() => onIndexChange(currentIndex + 1)}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Dots indicator */}
      <div className="flex items-center justify-center gap-1.5 py-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => onIndexChange(i)}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === currentIndex
                ? "w-4 bg-primary"
                : "w-1.5 bg-muted-foreground/30"
            )}
          />
        ))}
      </div>
    </div>
  );
}
