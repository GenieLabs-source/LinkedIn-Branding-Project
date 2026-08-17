"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Download, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const STYLE_OPTIONS = [
  { value: "quote", label: "Quote" },
  { value: "stat", label: "Statistic" },
  { value: "tip", label: "Tip / Insight" },
  { value: "announcement", label: "Announcement" },
];

export default function PostImagePage() {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [style, setStyle] = useState("quote");
  const [primaryColor, setPrimaryColor] = useState("#3b82f6");
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function generate() {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/visual/post-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, subtitle, authorName, style, primaryColor }),
      });
      if (!res.ok) throw new Error("Failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      toast.success("Image generated!");
    } catch {
      toast.error("Generation failed");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = "linkedin-post-image.png";
    a.click();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/create"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Post Image Generator</h1>
        <p className="text-sm text-muted-foreground">
          Create 1200x1200 images for your LinkedIn posts
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title / Main text</Label>
              <Textarea
                placeholder="The main text or quote"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Subtitle (optional)</Label>
              <Input
                placeholder="Supporting text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Author name (optional)</Label>
                <Input
                  placeholder="Your name"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Style</Label>
                <Select value={style} onValueChange={(v) => v && setStyle(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STYLE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Accent color</Label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <span className="text-xs text-muted-foreground">{primaryColor}</span>
              </div>
            </div>

            <Button onClick={generate} disabled={loading} className="w-full">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Generate Image"
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Label className="text-sm">Preview</Label>
          {previewUrl ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-lg border">
                <img
                  src={previewUrl}
                  alt="Post image preview"
                  className="w-full"
                />
              </div>
              <Button variant="outline" onClick={download} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download PNG
              </Button>
            </div>
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Image preview will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
