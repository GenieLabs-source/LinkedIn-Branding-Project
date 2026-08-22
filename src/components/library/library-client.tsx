"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Search,
  Heart,
  MessageCircle,
  Repeat2,
  Copy,
} from "lucide-react";
import type { ViralPost } from "@/types";

const SORT_OPTIONS = [
  { value: "likes", label: "Most Liked" },
  { value: "comments", label: "Most Commented" },
  { value: "reposts", label: "Most Reposted" },
];

function formatNum(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function getTopics(posts: ViralPost[]): string[] {
  const set = new Set<string>();
  for (const p of posts) {
    if (p.topic) set.add(p.topic);
  }
  return ["all", ...Array.from(set).sort()];
}

function getFormats(posts: ViralPost[]): string[] {
  const set = new Set<string>();
  for (const p of posts) {
    if (p.post_format) set.add(p.post_format);
  }
  return ["all", ...Array.from(set).sort()];
}

export function LibraryClient({ posts }: { posts: ViralPost[] }) {
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("all");
  const [format, setFormat] = useState("all");
  const [sortBy, setSortBy] = useState("likes");

  const topics = useMemo(() => getTopics(posts), [posts]);
  const formats = useMemo(() => getFormats(posts), [posts]);

  const filtered = useMemo(() => {
    let result = [...posts];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          (p.author_name || "").toLowerCase().includes(q)
      );
    }

    if (topic !== "all") {
      result = result.filter((p) => p.topic === topic);
    }

    if (format !== "all") {
      result = result.filter((p) => p.post_format === format);
    }

    const key = sortBy as "likes" | "comments" | "reposts";
    result.sort((a, b) => (b[key] || 0) - (a[key] || 0));

    return result;
  }, [posts, search, topic, format, sortBy]);

  function copyPost(content: string) {
    navigator.clipboard.writeText(content);
    toast.success("Post copied to clipboard!");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Viral Library</h1>
        <p className="text-sm text-muted-foreground">
          Browse high-performing LinkedIn posts for inspiration and frameworks
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={topic} onValueChange={(v) => v && setTopic(v)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Topic" />
          </SelectTrigger>
          <SelectContent>
            {topics.map((t) => (
              <SelectItem key={t} value={t}>
                {t === "all"
                  ? "All Topics"
                  : t.charAt(0).toUpperCase() + t.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={format} onValueChange={(v) => v && setFormat(v)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent>
            {formats.map((f) => (
              <SelectItem key={f} value={f}>
                {f === "all"
                  ? "All Formats"
                  : f.charAt(0).toUpperCase() + f.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => v && setSortBy(v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} post{filtered.length !== 1 ? "s" : ""} found
      </p>

      <div className="space-y-4">
        {filtered.map((post) => (
          <Card key={post.id}>
            <CardContent className="py-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="font-semibold text-sm">
                    {post.author_name || "Unknown Author"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {post.author_headline || ""}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {post.topic && (
                    <Badge variant="secondary" className="text-xs">
                      {post.topic}
                    </Badge>
                  )}
                  {post.post_format && (
                    <Badge variant="outline" className="text-xs">
                      {post.post_format}
                    </Badge>
                  )}
                </div>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed mb-4">
                {post.content}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" />
                    {formatNum(post.likes)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {formatNum(post.comments)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Repeat2 className="h-3.5 w-3.5" />
                    {formatNum(post.reposts)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyPost(post.content)}
                >
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
