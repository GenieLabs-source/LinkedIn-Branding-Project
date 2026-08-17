"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { BarChart3, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ScoreResult {
  hook_strength: { score: number; reason: string };
  strategy_alignment: { score: number; reason: string };
  readability: { score: number; reason: string };
  engagement_potential: { score: number; reason: string };
  authenticity: { score: number; reason: string };
  overall: number;
  improvements: string[];
  rewritten_version: string | null;
}

export default function PostScorerPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);

  async function score() {
    if (text.trim().length < 20) {
      toast.error("Post must be at least 20 characters");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/content/score-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postText: text }),
      });

      if (!response.ok) throw new Error("Failed");
      const data = await response.json();
      setResult(data);
    } catch {
      toast.error("Scoring failed. Make sure your API key is configured.");
    } finally {
      setLoading(false);
    }
  }

  const dimensions = result
    ? [
        { label: "Hook Strength", value: result.hook_strength.score, reason: result.hook_strength.reason },
        { label: "Readability", value: result.readability.score, reason: result.readability.reason },
        { label: "Engagement Potential", value: result.engagement_potential.score, reason: result.engagement_potential.reason },
        { label: "Authenticity", value: result.authenticity.score, reason: result.authenticity.reason },
        { label: "Strategy Alignment", value: result.strategy_alignment.score, reason: result.strategy_alignment.reason },
      ]
    : [];

  function scoreColor(value: number) {
    if (value >= 8) return "text-green-500";
    if (value >= 6) return "text-yellow-500";
    return "text-red-500";
  }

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
          <BarChart3 className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">LinkedIn Post Scorer</h1>
        </div>
        <p className="text-muted-foreground">
          Get an AI-powered score and actionable feedback on your LinkedIn post.
        </p>
      </div>

      <div className="space-y-4">
        <Textarea
          placeholder="Paste your LinkedIn post here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          className="text-base"
        />

        <Button onClick={score} disabled={loading} className="w-full">
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <BarChart3 className="mr-2 h-4 w-4" />
          )}
          Score My Post
        </Button>

        {result && (
          <div className="space-y-4">
            <Card>
              <CardContent className="py-6 text-center">
                <p className={`text-5xl font-bold ${scoreColor(result.overall)}`}>
                  {result.overall}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Overall Score / 10
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {dimensions.map(({ label, value, reason }) => (
                  <div key={label} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{label}</span>
                      <span className={scoreColor(value)}>{value}/10</span>
                    </div>
                    <Progress value={value * 10} className="h-2" />
                    <p className="text-xs text-muted-foreground">{reason}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {result.improvements.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Improvements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.improvements.map((s, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {result.rewritten_version && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Suggested Rewrite</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {result.rewritten_version}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Want full strategy and content creation?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
