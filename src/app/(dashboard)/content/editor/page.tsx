"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { LinkedInEditor } from "@/components/editor/linkedin-editor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Profile, ContentPillar } from "@/types";

export default function EditorPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [topic, setTopic] = useState("");
  const [pillar, setPillar] = useState("");
  const [postType, setPostType] = useState("story");
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (data) setProfile(data);
    }
    loadProfile();
  }, [supabase]);

  const pillars: ContentPillar[] = profile?.content_pillars ?? [];

  async function handleGenerate() {
    if (!topic.trim()) {
      toast.error("Enter a topic first");
      return;
    }
    setGenerating(true);
    try {
      const response = await fetch("/api/content/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, pillar, postType }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const data = await response.json();
      setGeneratedContent(data.body || data.hook + "\n\n" + data.body);
      setScore(data.score);
      toast.success("Post generated!");
    } catch {
      toast.error("Failed to generate post");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave(htmlContent: string, plainText: string) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      title: topic || "Untitled Post",
      content: htmlContent,
      content_plain: plainText,
      pillar: pillar || null,
      post_type: postType,
      format: "text",
      score: score,
      status: "draft",
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Post saved as draft!");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/content"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Post Editor</h1>
          <p className="text-sm text-muted-foreground">
            Write, format, and preview your LinkedIn post
          </p>
        </div>
      </div>

      {/* AI Generation Controls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Post Writer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label className="text-xs">Topic</Label>
              <Input
                placeholder="What should this post be about?"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="w-40 space-y-1.5">
              <Label className="text-xs">Pillar</Label>
              <Select value={pillar} onValueChange={(v) => v && setPillar(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select pillar" />
                </SelectTrigger>
                <SelectContent>
                  {pillars.map((p) => (
                    <SelectItem key={p.name} value={p.name}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-36 space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={postType} onValueChange={(v) => v && setPostType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="story">Story</SelectItem>
                  <SelectItem value="data">Data-driven</SelectItem>
                  <SelectItem value="contrarian">Contrarian</SelectItem>
                  <SelectItem value="howto">How-to</SelectItem>
                  <SelectItem value="engagement">Engagement</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate
            </Button>
          </div>
          {score !== null && (
            <div className="mt-3">
              <Badge
                variant={score >= 7 ? "default" : "secondary"}
                className="text-xs"
              >
                Strategy Alignment: {score}/10
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Editor + Preview */}
      <LinkedInEditor
        authorName={profile?.full_name ?? "Your Name"}
        authorHeadline={profile?.linkedin_headline ?? "Your LinkedIn Headline"}
        authorAvatar={profile?.linkedin_avatar_url}
        initialContent={generatedContent}
        onSave={handleSave}
        onGenerate={handleGenerate}
        generating={generating}
      />
    </div>
  );
}
