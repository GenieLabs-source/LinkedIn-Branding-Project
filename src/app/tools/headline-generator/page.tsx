"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Copy, ArrowLeft, Zap } from "lucide-react";
import Link from "next/link";

export default function HeadlineGeneratorPage() {
  const [role, setRole] = useState("");
  const [useEmojis, setUseEmojis] = useState(true);
  const [loading, setLoading] = useState(false);
  const [headlines, setHeadlines] = useState<string[]>([]);

  async function generate() {
    if (!role.trim()) {
      toast.error("Please describe what you do");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/content/generate-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, expertise: useEmojis ? "include emojis" : "" }),
      });
      if (!response.ok) throw new Error("Failed");
      const data = await response.json();
      setHeadlines(data.headlines || []);
    } catch {
      toast.error("Generation failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied!");
  }

  return (
    <div className="min-h-screen" style={{ background: "#F4F5FA" }}>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/tools"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: "#3A3541AD" }}
        >
          <ArrowLeft className="h-4 w-4" />
          All Tools
        </Link>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3" style={{ color: "#3A3541DE" }}>
            LinkedIn Headline Generator
          </h1>
          <p className="text-base" style={{ color: "#3A3541AD" }}>
            Generate an engaging LinkedIn headline for free using AI and get
            more profile visits.
          </p>
        </div>

        <div className="mx-auto max-w-lg space-y-6">
          <div>
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "#3A3541DE" }}
            >
              Describe what you do
            </label>
            <input
              type="text"
              placeholder="e.g., marketier"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              className="w-full rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              style={{
                border: "1px solid rgba(58, 53, 65, 0.2)",
                color: "#3A3541DE",
                background: "white",
              }}
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setUseEmojis(!useEmojis)}
              className="relative h-6 w-11 rounded-full transition-colors"
              style={{ background: useEmojis ? "#8C57FF" : "rgba(58, 53, 65, 0.2)" }}
            >
              <span
                className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform"
                style={{ left: useEmojis ? "22px" : "2px" }}
              />
            </button>
            <span className="text-sm font-medium" style={{ color: "#3A3541DE" }}>
              Use Emojis
            </span>
          </div>

          <button
            onClick={generate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60"
            style={{
              background: "#8C57FF",
              boxShadow: "0 4px 14px rgba(140, 87, 255, 0.4)",
            }}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Zap className="h-4 w-4" />
            )}
            Generate LinkedIn Headline
          </button>

          {headlines.length > 0 && (
            <div className="space-y-3 pt-2">
              {headlines.map((headline, i) => (
                <div
                  key={i}
                  className="rounded-lg overflow-hidden"
                  style={{ border: "1px solid rgba(58, 53, 65, 0.08)" }}
                >
                  <div className="px-4 py-3.5 bg-white">
                    <p className="text-sm leading-relaxed" style={{ color: "#3A3541DE" }}>
                      {headline}
                    </p>
                  </div>
                  <button
                    onClick={() => copy(headline)}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-colors"
                    style={{ background: "rgba(140, 87, 255, 0.06)", color: "#8C57FF" }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy text
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="mt-16 mx-auto max-w-lg pt-10"
          style={{ borderTop: "2px dashed rgba(58, 53, 65, 0.1)" }}
        >
          <h2 className="text-xl font-bold mb-8" style={{ color: "#3A3541DE" }}>
            How to generate LinkedIn headlines using our AI?
          </h2>
          {[
            {
              step: "1",
              title: "Describe what you do",
              desc: "Enter a description that goes beyond your job title. Include your expertise, focus area, or the content you share on LinkedIn.",
            },
            {
              step: "2",
              title: "Click generate",
              desc: 'Hit the "Generate" button. Our AI will craft headlines uniquely tailored to your professional persona.',
            },
            {
              step: "3",
              title: "Copy and use",
              desc: "Pick the headline you like best and copy it to your LinkedIn profile. Update it regularly to stay fresh.",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-4 mb-8">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ background: "#56CA00" }}
              >
                {item.step}
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1" style={{ color: "#3A3541DE" }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#3A3541AD" }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm" style={{ color: "#3A3541AD" }}>
            Want AI-powered content strategy?{" "}
            <Link href="/signup" className="font-medium hover:underline" style={{ color: "#8C57FF" }}>
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
