"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlignLeft, ArrowLeft } from "lucide-react";
import Link from "next/link";

const LIMITS = [
  { name: "LinkedIn Post", max: 3000 },
  { name: "LinkedIn Article", max: 120000 },
  { name: "LinkedIn Headline", max: 220 },
  { name: "LinkedIn Summary", max: 2600 },
  { name: "Tweet / X Post", max: 280 },
];

export default function CharacterCounterPage() {
  const [text, setText] = useState("");

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lineCount = text ? text.split("\n").length : 0;
  const sentenceCount = text.trim()
    ? text.split(/[.!?]+/).filter((s) => s.trim()).length
    : 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Link
        href="/tools"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All Tools
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <AlignLeft className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">LinkedIn Character Counter</h1>
        </div>
        <p className="text-muted-foreground">
          Count characters, words, and check against LinkedIn limits.
        </p>
      </div>

      <div className="space-y-4">
        <Textarea
          placeholder="Paste or type your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          className="text-base"
        />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Characters", value: charCount },
            { label: "Words", value: wordCount },
            { label: "Lines", value: lineCount },
            { label: "Sentences", value: sentenceCount },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="py-3 text-center">
                <p className="text-2xl font-bold text-primary">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Platform Limits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {LIMITS.map(({ name, max }) => {
              const pct = Math.min((charCount / max) * 100, 100);
              const over = charCount > max;
              return (
                <div key={name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{name}</span>
                    <span
                      className={
                        over ? "text-destructive font-medium" : "text-muted-foreground"
                      }
                    >
                      {charCount}/{max}
                      {over && ` (${charCount - max} over)`}
                    </span>
                  </div>
                  <Progress
                    value={pct}
                    className={`h-2 ${over ? "[&>div]:bg-destructive" : ""}`}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Want AI-powered content writing?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
