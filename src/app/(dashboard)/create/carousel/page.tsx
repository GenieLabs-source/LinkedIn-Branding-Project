"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Download, Loader2, Plus, Trash2, ArrowLeft, GripVertical } from "lucide-react";
import Link from "next/link";

interface Slide {
  title: string;
  body: string;
  isCover: boolean;
  isEnd: boolean;
}

function createDefaultSlides(): Slide[] {
  return [
    { title: "", body: "", isCover: true, isEnd: false },
    { title: "", body: "", isCover: false, isEnd: false },
    { title: "", body: "", isCover: false, isEnd: false },
    { title: "Follow for more", body: "", isCover: false, isEnd: true },
  ];
}

export default function CarouselPage() {
  const [slides, setSlides] = useState<Slide[]>(createDefaultSlides);
  const [authorName, setAuthorName] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#3b82f6");
  const [loading, setLoading] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  function updateSlide(idx: number, field: keyof Slide, value: string | boolean) {
    setSlides((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  }

  function addSlide() {
    if (slides.length >= 10) {
      toast.error("Maximum 10 slides");
      return;
    }
    const endIdx = slides.findIndex((s) => s.isEnd);
    const newSlide: Slide = { title: "", body: "", isCover: false, isEnd: false };
    setSlides((prev) => {
      const next = [...prev];
      if (endIdx >= 0) {
        next.splice(endIdx, 0, newSlide);
      } else {
        next.push(newSlide);
      }
      return next;
    });
  }

  function removeSlide(idx: number) {
    if (slides.length <= 2) {
      toast.error("Minimum 2 slides");
      return;
    }
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  }

  async function generate() {
    const hasEmptyTitle = slides.some((s) => !s.title.trim());
    if (hasEmptyTitle) {
      toast.error("All slides need a title");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/visual/carousel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides, authorName, primaryColor }),
      });
      if (!res.ok) throw new Error("Failed");

      const data = await res.json();
      setPreviewImages(
        data.slides.map((b64: string) => `data:image/png;base64,${b64}`)
      );
      toast.success("Carousel generated!");
    } catch {
      toast.error("Generation failed");
    } finally {
      setLoading(false);
    }
  }

  function downloadAll() {
    previewImages.forEach((dataUrl, i) => {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `carousel-slide-${i + 1}.png`;
      a.click();
    });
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
        <h1 className="text-2xl font-bold tracking-tight">Carousel Generator</h1>
        <p className="text-sm text-muted-foreground">
          Build multi-slide carousels (1080x1080) for LinkedIn document posts
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Author name</Label>
              <Input
                placeholder="Your name (shown on last slide)"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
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
          </div>

          <div className="space-y-3">
            {slides.map((slide, idx) => (
              <Card key={idx}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">
                      {slide.isCover
                        ? "Cover Slide"
                        : slide.isEnd
                          ? "End Slide"
                          : `Slide ${idx + 1}`}
                    </CardTitle>
                    {!slide.isCover && !slide.isEnd && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeSlide(idx)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Input
                    placeholder="Slide title"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, "title", e.target.value)}
                  />
                  <Textarea
                    placeholder="Body text (optional)"
                    value={slide.body}
                    onChange={(e) => updateSlide(idx, "body", e.target.value)}
                    rows={2}
                  />
                </CardContent>
              </Card>
            ))}
          </div>

          <Button variant="outline" onClick={addSlide} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Slide
          </Button>

          <Button onClick={generate} disabled={loading} className="w-full">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              "Generate Carousel"
            )}
          </Button>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <Label className="text-sm">Preview</Label>
          {previewImages.length > 0 ? (
            <div className="space-y-3">
              <div className="space-y-2">
                {previewImages.map((src, i) => (
                  <div key={i} className="overflow-hidden rounded-lg border">
                    <img src={src} alt={`Slide ${i + 1}`} className="w-full" />
                  </div>
                ))}
              </div>
              <Button variant="outline" onClick={downloadAll} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download All Slides
              </Button>
            </div>
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Carousel preview will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
