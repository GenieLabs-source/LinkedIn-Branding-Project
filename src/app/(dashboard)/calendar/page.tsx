"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Copy,
  Sparkles,
  CalendarDays,
  Settings2,
  Pencil,
  Palmtree,
  Image as ImageIcon,
  FileText,
  Film,
  Layers,
  Type,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PostPreview } from "@/components/post-preview";
import type {
  CalendarEntry,
  CalendarBrief,
  CalendarStatus,
  PostFormat,
  PostingDay,
  Post,
} from "@/types";

const FORMAT_CONFIG: Record<
  PostFormat,
  { label: string; color: string; icon: typeof Type }
> = {
  text: {
    label: "Text",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: Type,
  },
  image: {
    label: "Image",
    color: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    icon: ImageIcon,
  },
  carousel: {
    label: "Carousel",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    icon: Layers,
  },
  reel: {
    label: "Reel",
    color: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    icon: Film,
  },
  article: {
    label: "Article",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    icon: FileText,
  },
  poll: {
    label: "Poll",
    color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    icon: BarChart3,
  },
};

const STATUS_COLORS: Record<CalendarStatus, string> = {
  planned: "bg-zinc-500/10 text-zinc-400",
  draft_ready: "bg-yellow-500/10 text-yellow-400",
  approved: "bg-green-500/10 text-green-400",
  scheduled: "bg-blue-500/10 text-blue-400",
  posted: "bg-emerald-500/10 text-emerald-400",
  skipped: "bg-red-500/10 text-red-400",
};

const DAYS_OF_WEEK = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getWeekDates(date: Date): Date[] {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function getMonthDates(date: Date): Date[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startDate = new Date(firstDay);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const dates: Date[] = [];
  const current = new Date(startDate);
  while (current <= lastDay || current.getDay() !== 0) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
    if (dates.length >= 42) break;
  }
  return dates;
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

function isSameDay(a: Date, b: Date): boolean {
  return formatDate(a) === formatDate(b);
}

export default function CalendarPage() {
  const supabase = createClient();
  const [view, setView] = useState<"week" | "month">("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [postingSchedule, setPostingSchedule] = useState<PostingDay[]>([]);
  const [vacationMode, setVacationMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<CalendarEntry | null>(
    null
  );
  const [generatedPost, setGeneratedPost] = useState<{
    draft: {
      hook: string;
      body: string;
      image_description: string | null;
      carousel_slides: Array<{ headline: string; body: string }> | null;
      reel_script: { hook: string; body: string; cta: string; visual_notes: string } | null;
      hashtags: string[];
    };
    score: { overall: number };
    visual: { imageUrl?: string; videoUrl?: string } | null;
    postId: string;
  } | null>(null);
  const [postData, setPostData] = useState<Post | null>(null);
  const [generatingPostId, setGeneratingPostId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("posting_schedule, vacation_mode")
      .eq("id", user.id)
      .single();

    if (profile) {
      setPostingSchedule(
        (profile.posting_schedule as PostingDay[]) || defaultSchedule()
      );
      setVacationMode(profile.vacation_mode ?? false);
    }

    const dates =
      view === "week"
        ? getWeekDates(currentDate)
        : getMonthDates(currentDate);
    const startStr = formatDate(dates[0]);
    const endStr = formatDate(dates[dates.length - 1]);

    const { data: calEntries } = await supabase
      .from("content_calendar")
      .select("*")
      .eq("user_id", user.id)
      .gte("scheduled_date", startStr)
      .lte("scheduled_date", endStr)
      .order("scheduled_date", { ascending: true });

    setEntries((calEntries as CalendarEntry[]) || []);
    setLoading(false);
  }, [supabase, view, currentDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function defaultSchedule(): PostingDay[] {
    return DAYS_OF_WEEK.map((day) => ({
      day,
      enabled: !["saturday", "sunday"].includes(day),
      time: "09:00",
    }));
  }

  function navigate(direction: number) {
    const newDate = new Date(currentDate);
    if (view === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  }

  function getEntriesForDate(date: Date): CalendarEntry[] {
    const dateStr = formatDate(date);
    return entries.filter((e) => e.scheduled_date === dateStr);
  }

  async function handleGeneratePipeline() {
    setGenerating(true);
    try {
      const res = await fetch("/api/agents/run-pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: "Generate engaging LinkedIn content",
          competitorNames: [],
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Pipeline failed");
      }

      toast.success("Content calendar generated! Refreshing...");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to generate calendar"
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleStatusChange(
    entryId: string,
    newStatus: CalendarStatus
  ) {
    const { error } = await supabase
      .from("content_calendar")
      .update({ status: newStatus })
      .eq("id", entryId);

    if (error) {
      toast.error("Failed to update status");
    } else {
      setEntries((prev) =>
        prev.map((e) => (e.id === entryId ? { ...e, status: newStatus } : e))
      );
      toast.success(`Status updated to ${newStatus.replace("_", " ")}`);
    }
  }

  async function handleScheduleUpdate(schedule: PostingDay[]) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ posting_schedule: schedule })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to save schedule");
    } else {
      setPostingSchedule(schedule);
      toast.success("Posting schedule updated");
    }
  }

  async function handleVacationToggle(enabled: boolean) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ vacation_mode: enabled })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to update vacation mode");
    } else {
      setVacationMode(enabled);
      toast.success(enabled ? "Vacation mode ON" : "Vacation mode OFF");
    }
  }

  async function handleGeneratePost(entry: CalendarEntry) {
    if (!entry.brief || !entry.format) return;

    setGeneratingPostId(entry.id);
    toast.info("Generating your finished post — this may take a minute...");
    try {
      const res = await fetch("/api/agents/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: entry.brief,
          format: entry.format,
          calendarEntryId: entry.id,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }

      const data = await res.json();
      setGeneratedPost({
        draft: data.draft,
        score: data.score,
        visual: data.visual,
        postId: data.postId,
      });
      toast.success(
        `Post generated! Score: ${data.score?.overall}/10 (${data.rounds} round${data.rounds > 1 ? "s" : ""})`
      );
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to generate post"
      );
    } finally {
      setGeneratingPostId(null);
    }
  }

  async function loadPostData(postId: string) {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .eq("id", postId)
      .single();
    if (data) setPostData(data as Post);
  }

  const headerLabel =
    view === "week"
      ? (() => {
          const weekDates = getWeekDates(currentDate);
          const start = weekDates[0];
          const end = weekDates[6];
          const startMonth = start.toLocaleString("default", {
            month: "short",
          });
          const endMonth = end.toLocaleString("default", { month: "short" });
          if (startMonth === endMonth) {
            return `${startMonth} ${start.getDate()} – ${end.getDate()}, ${end.getFullYear()}`;
          }
          return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
        })()
      : currentDate.toLocaleString("default", {
          month: "long",
          year: "numeric",
        });

  const today = new Date();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Content Calendar
          </h1>
          <p className="text-sm text-muted-foreground">
            Plan, schedule, and track your content pipeline
          </p>
        </div>
        <div className="flex items-center gap-2">
          {vacationMode && (
            <Badge
              variant="outline"
              className="border-amber-500/30 text-amber-400"
            >
              <Palmtree className="mr-1 h-3 w-3" />
              Vacation
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 className="mr-2 h-4 w-4" />
            Schedule
          </Button>
          <Button
            size="sm"
            onClick={handleGeneratePipeline}
            disabled={generating}
          >
            {generating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {generating ? "Generating..." : "Generate Calendar"}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => navigate(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="ml-2 text-lg font-semibold">{headerLabel}</span>
        </div>
        <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
          <Button
            variant={view === "week" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("week")}
          >
            Week
          </Button>
          <Button
            variant={view === "month" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("month")}
          >
            Month
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : view === "week" ? (
        <WeekView
          dates={getWeekDates(currentDate)}
          entries={entries}
          postingSchedule={postingSchedule}
          today={today}
          onEntryClick={setSelectedEntry}
          getEntriesForDate={getEntriesForDate}
        />
      ) : (
        <MonthView
          dates={getMonthDates(currentDate)}
          entries={entries}
          currentMonth={currentDate.getMonth()}
          today={today}
          onEntryClick={setSelectedEntry}
          getEntriesForDate={getEntriesForDate}
        />
      )}

      {/* Entry count */}
      {entries.length > 0 && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>{entries.length} entries this {view}</span>
          <span className="text-green-400">
            {entries.filter((e) => e.status === "approved" || e.status === "posted").length} ready
          </span>
          <span className="text-yellow-400">
            {entries.filter((e) => e.status === "planned" || e.status === "draft_ready").length} pending
          </span>
        </div>
      )}

      {/* Empty state */}
      {!loading && entries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <CalendarDays className="mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No content planned</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Generate your content calendar using AI. It will analyze your
            strategy, research trending topics, and create a week of content
            ideas with format assignments.
          </p>
          <Button
            className="mt-6"
            onClick={handleGeneratePipeline}
            disabled={generating}
          >
            {generating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Content Calendar
          </Button>
        </div>
      )}

      {/* Entry Detail Dialog */}
      <EntryDetailDialog
        entry={selectedEntry}
        open={!!selectedEntry}
        onClose={() => {
          setSelectedEntry(null);
          setGeneratedPost(null);
          setPostData(null);
        }}
        onStatusChange={handleStatusChange}
        onGenerate={handleGeneratePost}
        generatedPost={generatedPost}
        postData={postData}
        onLoadPost={loadPostData}
        isGenerating={generatingPostId === selectedEntry?.id}
      />

      {/* Schedule Settings Dialog */}
      <ScheduleSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        schedule={postingSchedule}
        vacationMode={vacationMode}
        onScheduleUpdate={handleScheduleUpdate}
        onVacationToggle={handleVacationToggle}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Week View
// ---------------------------------------------------------------------------

function WeekView({
  dates,
  postingSchedule,
  today,
  onEntryClick,
  getEntriesForDate,
}: {
  dates: Date[];
  entries: CalendarEntry[];
  postingSchedule: PostingDay[];
  today: Date;
  onEntryClick: (e: CalendarEntry) => void;
  getEntriesForDate: (d: Date) => CalendarEntry[];
}) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {dates.map((date, i) => {
        const dayEntries = getEntriesForDate(date);
        const isToday = isSameDay(date, today);
        const daySchedule = postingSchedule.find(
          (s) => s.day === DAYS_OF_WEEK[date.getDay()]
        );
        const isOff = daySchedule && !daySchedule.enabled;

        return (
          <div
            key={i}
            className={cn(
              "min-h-[200px] rounded-lg border p-3 transition-colors",
              isToday && "border-primary/50 bg-primary/5",
              isOff && "bg-muted/30 opacity-60"
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-muted-foreground">
                  {DAY_LABELS[date.getDay()]}
                </span>
                <p
                  className={cn(
                    "text-lg font-bold",
                    isToday && "text-primary"
                  )}
                >
                  {date.getDate()}
                </p>
              </div>
              {daySchedule?.time && !isOff && (
                <span className="text-xs text-muted-foreground">
                  {daySchedule.time}
                </span>
              )}
            </div>

            <div className="space-y-2">
              {dayEntries.map((entry) => (
                <CalendarCard
                  key={entry.id}
                  entry={entry}
                  onClick={() => onEntryClick(entry)}
                />
              ))}
            </div>

            {isOff && dayEntries.length === 0 && (
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Day off
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Month View
// ---------------------------------------------------------------------------

function MonthView({
  dates,
  currentMonth,
  today,
  onEntryClick,
  getEntriesForDate,
}: {
  dates: Date[];
  entries: CalendarEntry[];
  currentMonth: number;
  today: Date;
  onEntryClick: (e: CalendarEntry) => void;
  getEntriesForDate: (d: Date) => CalendarEntry[];
}) {
  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1">
        {DAY_LABELS.map((label) => (
          <div
            key={label}
            className="p-2 text-center text-xs font-medium text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {dates.map((date, i) => {
          const dayEntries = getEntriesForDate(date);
          const isToday = isSameDay(date, today);
          const isCurrentMonth = date.getMonth() === currentMonth;

          return (
            <div
              key={i}
              className={cn(
                "min-h-[100px] rounded-md border p-2 transition-colors",
                !isCurrentMonth && "opacity-40",
                isToday && "border-primary/50 bg-primary/5"
              )}
            >
              <p
                className={cn(
                  "mb-1 text-sm font-medium",
                  isToday && "text-primary"
                )}
              >
                {date.getDate()}
              </p>
              <div className="space-y-1">
                {dayEntries.slice(0, 2).map((entry) => (
                  <CalendarCardCompact
                    key={entry.id}
                    entry={entry}
                    onClick={() => onEntryClick(entry)}
                  />
                ))}
                {dayEntries.length > 2 && (
                  <p className="text-xs text-muted-foreground">
                    +{dayEntries.length - 2} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Calendar Cards
// ---------------------------------------------------------------------------

function CalendarCard({
  entry,
  onClick,
}: {
  entry: CalendarEntry;
  onClick: () => void;
}) {
  const format = entry.format || "text";
  const config = FORMAT_CONFIG[format];
  const FormatIcon = config.icon;
  const brief = entry.brief as CalendarBrief | null;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full rounded-md border p-2 text-left transition-all hover:ring-1 hover:ring-primary/30",
        config.color
      )}
    >
      <div className="mb-1 flex items-center gap-1">
        <FormatIcon className="h-3 w-3" />
        <span className="text-xs font-medium">{config.label}</span>
        <Badge
          variant="outline"
          className={cn("ml-auto h-4 px-1 text-[10px]", STATUS_COLORS[entry.status])}
        >
          {entry.status.replace("_", " ")}
        </Badge>
      </div>
      {brief && (
        <p className="line-clamp-2 text-xs opacity-80">{brief.topic}</p>
      )}
    </button>
  );
}

function CalendarCardCompact({
  entry,
  onClick,
}: {
  entry: CalendarEntry;
  onClick: () => void;
}) {
  const format = entry.format || "text";
  const config = FORMAT_CONFIG[format];
  const FormatIcon = config.icon;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-1 rounded px-1.5 py-0.5 text-left transition-all hover:ring-1 hover:ring-primary/30",
        config.color
      )}
    >
      <FormatIcon className="h-3 w-3 shrink-0" />
      <span className="truncate text-[11px]">
        {(entry.brief as CalendarBrief | null)?.topic || config.label}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Entry Detail Dialog
// ---------------------------------------------------------------------------

function EntryDetailDialog({
  entry,
  open,
  onClose,
  onStatusChange,
  onGenerate,
  generatedPost,
  postData,
  onLoadPost,
  isGenerating,
}: {
  entry: CalendarEntry | null;
  open: boolean;
  onClose: () => void;
  onStatusChange: (id: string, status: CalendarStatus) => void;
  onGenerate: (entry: CalendarEntry) => void;
  generatedPost: {
    draft: {
      hook: string;
      body: string;
      image_description: string | null;
      carousel_slides: Array<{ headline: string; body: string }> | null;
      reel_script: { hook: string; body: string; cta: string; visual_notes: string } | null;
      hashtags: string[];
    };
    score: { overall: number };
    visual: { imageUrl?: string; videoUrl?: string } | null;
    postId: string;
  } | null;
  postData: Post | null;
  onLoadPost: (postId: string) => void;
  isGenerating: boolean;
}) {
  const [showBrief, setShowBrief] = useState(false);

  useEffect(() => {
    if (entry?.post_id && !generatedPost) {
      onLoadPost(entry.post_id);
    }
  }, [entry?.post_id, generatedPost, onLoadPost]);

  if (!entry) return null;

  const brief = entry.brief as CalendarBrief | null;
  const format = entry.format || "text";
  const config = FORMAT_CONFIG[format];
  const FormatIcon = config.icon;

  const hasFinishedPost = generatedPost || postData;
  const postBody = generatedPost?.draft.body || postData?.content || "";
  const postHook = generatedPost?.draft.hook || postData?.hook || "";
  const postImageUrl = generatedPost?.visual?.imageUrl || postData?.image_url;
  const postVideoUrl = generatedPost?.visual?.videoUrl || postData?.video_url;
  const postScore = generatedPost?.score?.overall ?? postData?.score;
  const postHashtags = generatedPost?.draft.hashtags || [];
  const carouselSlides = generatedPost?.draft.carousel_slides || (postData?.carousel_data as Array<{ headline: string; body: string }> | null);
  const reelScript = generatedPost?.draft.reel_script || null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FormatIcon className="h-5 w-5" />
            {brief?.topic || "Untitled entry"}
          </DialogTitle>
          <DialogDescription>
            Scheduled for{" "}
            {new Date(entry.scheduled_date + "T00:00:00").toLocaleDateString(
              "en-US",
              { weekday: "long", month: "long", day: "numeric" }
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Format & Status badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={config.color}>
              {config.label}
            </Badge>
            <Badge variant="outline" className={STATUS_COLORS[entry.status]}>
              {entry.status.replace("_", " ")}
            </Badge>
            {entry.bucket && <Badge variant="outline">{entry.bucket}</Badge>}
          </div>

          {/* Finished Post Preview */}
          {hasFinishedPost && postBody && (
            <div className="flex justify-center">
              <PostPreview
                authorName="You"
                hook={postHook}
                body={postBody}
                format={format}
                imageUrl={postImageUrl}
                videoUrl={postVideoUrl}
                carouselSlides={carouselSlides}
                hashtags={postHashtags}
                score={postScore}
                reelScript={reelScript}
              />
            </div>
          )}

          {/* Generating state */}
          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Crafting your {config.label.toLowerCase()} post...</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Writing, scoring, and generating visuals
              </p>
            </div>
          )}

          {/* Generate button — only when no post exists */}
          {!hasFinishedPost && !isGenerating && entry.status === "planned" && (
            <Button className="w-full" onClick={() => onGenerate(entry)}>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Finished {config.label} Post
            </Button>
          )}

          {/* Brief toggle */}
          {brief && (
            <div>
              <button
                onClick={() => setShowBrief(!showBrief)}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <ChevronRight
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    showBrief && "rotate-90"
                  )}
                />
                {showBrief ? "Hide" : "Show"} Brief
              </button>
              {showBrief && (
                <Card className="mt-2">
                  <CardContent className="space-y-2 pt-4 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-muted-foreground">Pillar: </span>
                        {brief.pillar}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Angle: </span>
                        {brief.angle}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Emotion: </span>
                        {brief.target_emotion}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Hook: </span>
                        {brief.hook_direction}
                      </div>
                    </div>
                    {brief.key_data_points.length > 0 && (
                      <div>
                        <span className="text-muted-foreground">Data: </span>
                        {brief.key_data_points.join(", ")}
                      </div>
                    )}
                    {entry.format_rationale && (
                      <div className="rounded-md bg-muted/30 p-2 text-xs">
                        <span className="font-medium">Why {config.label}? </span>
                        {entry.format_rationale}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Status change + actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {hasFinishedPost && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.location.href = `/content/editor?postId=${generatedPost?.postId || entry.post_id}`
                }
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <Label className="text-xs">Status:</Label>
              <Select
                value={entry.status}
                onValueChange={(v) =>
                  v && onStatusChange(entry.id, v as CalendarStatus)
                }
              >
                <SelectTrigger className="h-8 w-[140px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="draft_ready">Draft Ready</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="posted">Posted</SelectItem>
                  <SelectItem value="skipped">Skipped</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Schedule Settings Dialog
// ---------------------------------------------------------------------------

function ScheduleSettingsDialog({
  open,
  onClose,
  schedule,
  vacationMode,
  onScheduleUpdate,
  onVacationToggle,
}: {
  open: boolean;
  onClose: () => void;
  schedule: PostingDay[];
  vacationMode: boolean;
  onScheduleUpdate: (s: PostingDay[]) => void;
  onVacationToggle: (v: boolean) => void;
}) {
  const [localSchedule, setLocalSchedule] = useState<PostingDay[]>(schedule);

  useEffect(() => {
    setLocalSchedule(schedule);
  }, [schedule]);

  function toggleDay(day: string) {
    setLocalSchedule((prev) =>
      prev.map((s) => (s.day === day ? { ...s, enabled: !s.enabled } : s))
    );
  }

  function updateTime(day: string, time: string) {
    setLocalSchedule((prev) =>
      prev.map((s) => (s.day === day ? { ...s, time } : s))
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Posting Schedule</DialogTitle>
          <DialogDescription>
            Choose which days to post and at what time
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Vacation mode */}
          <div className="flex items-center justify-between rounded-md border p-3">
            <div className="flex items-center gap-2">
              <Palmtree className="h-4 w-4 text-amber-400" />
              <div>
                <Label className="text-sm font-medium">Vacation Mode</Label>
                <p className="text-xs text-muted-foreground">
                  Pause all scheduled posts
                </p>
              </div>
            </div>
            <Switch
              checked={vacationMode}
              onCheckedChange={onVacationToggle}
            />
          </div>

          {/* Day toggles */}
          <div className="space-y-2">
            {DAYS_OF_WEEK.map((day) => {
              const daySchedule = localSchedule.find((s) => s.day === day);
              const enabled = daySchedule?.enabled ?? false;
              const time = daySchedule?.time ?? "09:00";
              const label = day.charAt(0).toUpperCase() + day.slice(1);

              return (
                <div
                  key={day}
                  className="flex items-center justify-between rounded-md border p-2"
                >
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={enabled}
                      onCheckedChange={() => toggleDay(day)}
                    />
                    <Label
                      className={cn(
                        "text-sm",
                        !enabled && "text-muted-foreground"
                      )}
                    >
                      {label}
                    </Label>
                  </div>
                  {enabled && (
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => updateTime(day, e.target.value)}
                      className="rounded border bg-transparent px-2 py-1 text-sm"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <Button
            className="w-full"
            onClick={() => {
              onScheduleUpdate(localSchedule);
              onClose();
            }}
          >
            Save Schedule
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
