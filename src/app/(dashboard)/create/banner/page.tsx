"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  { value: "gradient", label: "Gradient" },
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
  { value: "geometric", label: "Geometric" },
];

const COLOR_PRESETS = [
  { name: "Blue", primary: "#3b82f6", accent: "#6366f1" },
  { name: "Emerald", primary: "#10b981", accent: "#06b6d4" },
  { name: "Amber", primary: "#f59e0b", accent: "#ef4444" },
  { name: "Purple", primary: "#8b5cf6", accent: "#ec4899" },
  { name: "Slate", primary: "#64748b", accent: "#475569" },
];

export default function BannerPage() {
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [tagline, setTagline] = useState("");
  const [style, setStyle] = useState("gradient");
  const [colorIdx, setColorIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function generate() {
    if (!name.trim() || !headline.trim()) {
      toast.error("Name and headline are required");
      return;
    }
    setLoading(true);
    try {
      const colors = COLOR_PRESETS[colorIdx];
      const res = await fetch("/api/visual/banner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          headline,
          tagline,
          style,
          primaryColor: colors.primary,
          accentColor: colors.accent,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      toast.success("Banner generated!");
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
    a.download = "linkedin-banner.png";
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
        <h1 className="text-2xl font-bold tracking-tight">LinkedIn Banner Generator</h1>
        <p className="text-sm text-muted-foreground">
          Create a professional 1584x396 banner for your LinkedIn profile
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Name / Title</Label>
              <Input
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Headline</Label>
              <Input
                placeholder="What you do — your value proposition"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tagline (optional)</Label>
              <Input
                placeholder="Short tagline or CTA"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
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
              <div className="space-y-1.5">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {COLOR_PRESETS.map((c, i) => (
                    <button
                      key={c.name}
                      className={`h-8 w-8 rounded-full border-2 transition-all ${
                        colorIdx === i
                          ? "border-white scale-110"
                          : "border-transparent"
                      }`}
                      style={{ background: c.primary }}
                      onClick={() => setColorIdx(i)}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={generate} disabled={loading} className="w-full">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Generate Banner"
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
                  alt="Banner preview"
                  className="w-full"
                />
              </div>
              <Button variant="outline" onClick={download} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download PNG
              </Button>
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Banner preview will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
