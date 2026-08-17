"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  Loader2,
  ArrowRight,
  ArrowLeft,
  Link2,
  Target,
  Users,
  X,
  Plus,
  CheckCircle2,
  Sparkles,
  Search,
} from "lucide-react";

interface SuggestedCompetitor {
  name: string;
  why: string;
  selected: boolean;
}

const STEPS = [
  {
    title: "Your LinkedIn Profile",
    description: "We'll analyze your profile to understand your current positioning",
    icon: Link2,
  },
  {
    title: "Your Goal",
    description: "Tell us what you want to be known for — this shapes everything",
    icon: Target,
  },
  {
    title: "Your Competitors",
    description: "We found creators in your space — select who to study",
    icon: Users,
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [findingCompetitors, setFindingCompetitors] = useState(false);

  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [country, setCountry] = useState("");
  const [suggestedCompetitors, setSuggestedCompetitors] = useState<SuggestedCompetitor[]>([]);
  const [manualName, setManualName] = useState("");

  function isValidLinkedInUrl(url: string) {
    return url.includes("linkedin.com/in/");
  }

  function canProceed() {
    if (step === 0) return isValidLinkedInUrl(linkedinUrl);
    if (step === 1) return goal.trim().length >= 10;
    if (step === 2) return suggestedCompetitors.some((c) => c.selected);
    return false;
  }

  async function findCompetitors() {
    setFindingCompetitors(true);
    try {
      const res = await fetch("/api/strategy/suggest-competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileData: { linkedin_url: linkedinUrl },
          goal,
          country: country.trim() || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const data = await res.json();
      setSuggestedCompetitors(
        (data.competitors || []).map((c: { name: string; why?: string }) => ({
          name: c.name,
          why: c.why || "Found in your niche",
          selected: true,
        }))
      );
      setStep(2);
    } catch {
      toast.error("Couldn't find competitors automatically. You can add them manually.");
      setSuggestedCompetitors([]);
      setStep(2);
    } finally {
      setFindingCompetitors(false);
    }
  }

  function toggleCompetitor(index: number) {
    setSuggestedCompetitors((prev) =>
      prev.map((c, i) => (i === index ? { ...c, selected: !c.selected } : c))
    );
  }

  function addManualCompetitor() {
    if (!manualName.trim()) return;
    setSuggestedCompetitors((prev) => [
      ...prev,
      {
        name: manualName.trim(),
        why: "Added by you",
        selected: true,
      },
    ]);
    setManualName("");
  }

  function removeCompetitor(index: number) {
    setSuggestedCompetitors((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleComplete() {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Not authenticated");
        return;
      }

      const selectedCompetitors = suggestedCompetitors.filter((c) => c.selected);
      const competitorNames = selectedCompetitors.map((c) => c.name);

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          linkedin_url: linkedinUrl,
          full_name: user.user_metadata?.full_name || null,
        });

      if (profileError) throw profileError;

      for (const comp of selectedCompetitors) {
        await supabase.from("competitors").insert({
          user_id: user.id,
          linkedin_url: "",
          name: comp.name,
          headline: null,
        });
      }

      toast.success("Generating your strategy — this may take a few minutes...");

      const response = await fetch("/api/agents/run-pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          competitorNames,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Strategy generation failed");
      }

      await supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("id", user.id);

      toast.success("Strategy generated! Check your calendar.");
      router.push("/calendar");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const StepIcon = STEPS[step].icon;
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <div className="w-full max-w-xl space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Step {step + 1} of {STEPS.length}
            </span>
            <span className="text-muted-foreground">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        <div className="flex justify-center gap-8">
          {STEPS.map((s, i) => (
            <div
              key={i}
              className={`flex flex-col items-center gap-1.5 ${
                i <= step ? "text-primary" : "text-muted-foreground/50"
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                  i < step
                    ? "border-primary bg-primary text-primary-foreground"
                    : i === step
                      ? "border-primary bg-primary/10"
                      : "border-muted"
                }`}
              >
                {i < step ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <s.icon className="h-4 w-4" />
                )}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s.title}</span>
            </div>
          ))}
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <StepIcon className="h-5 w-5 text-primary" />
              {STEPS[step].title}
            </CardTitle>
            <CardDescription>{STEPS[step].description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 0 && (
              <div className="space-y-2">
                <Label htmlFor="linkedin-url">LinkedIn Profile URL</Label>
                <Input
                  id="linkedin-url"
                  placeholder="https://linkedin.com/in/your-profile"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                />
                {linkedinUrl && !isValidLinkedInUrl(linkedinUrl) && (
                  <p className="text-xs text-destructive">
                    Please enter a valid LinkedIn profile URL (e.g., linkedin.com/in/username)
                  </p>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Your country</Label>
                  <Input
                    id="country"
                    placeholder="e.g., India, United States, Germany..."
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    We&apos;ll prioritize competitors from your country first, then show international ones.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal">What do you want to be known for?</Label>
                  <Textarea
                    id="goal"
                    placeholder="e.g., I want to be known as the go-to expert for B2B SaaS growth strategies, specifically helping startups reduce CAC while scaling..."
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Be specific. This shapes your entire content strategy and helps us find the right competitors. ({goal.length} characters)
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                {suggestedCompetitors.length > 0 ? (
                  <div className="space-y-2">
                    {suggestedCompetitors.map((comp, i) => (
                      <div
                        key={i}
                        className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                          comp.selected
                            ? "border-primary/50 bg-primary/5"
                            : "border-border/50 opacity-50"
                        }`}
                        onClick={() => toggleCompetitor(i)}
                      >
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                            comp.selected
                              ? "border-primary bg-primary"
                              : "border-muted-foreground/30"
                          }`}
                        >
                          {comp.selected && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium truncate">{comp.name}</p>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCompetitor(i);
                              }}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                          <p className="text-xs text-primary/70 mt-1">{comp.why}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <Users className="mb-2 h-8 w-8 text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">
                      No competitors found. Add them manually below.
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., Gary Vaynerchuk, Justin Welsh..."
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addManualCompetitor()}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addManualCompetitor}
                    disabled={!manualName.trim()}
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Add
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  {suggestedCompetitors.filter((c) => c.selected).length} competitor
                  {suggestedCompetitors.filter((c) => c.selected).length !== 1 ? "s" : ""} selected.
                  We'll research their content across LinkedIn, Twitter, Instagram, YouTube, and more.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="ghost"
            onClick={() => setStep(step - 1)}
            disabled={step === 0 || findingCompetitors}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          {step === 0 && (
            <Button onClick={() => setStep(1)} disabled={!canProceed()}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}

          {step === 1 && (
            <Button onClick={findCompetitors} disabled={!canProceed() || findingCompetitors}>
              {findingCompetitors ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Finding Competitors...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Find My Competitors
                </>
              )}
            </Button>
          )}

          {step === 2 && (
            <Button onClick={handleComplete} disabled={!canProceed() || loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Strategy...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate My Strategy
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
