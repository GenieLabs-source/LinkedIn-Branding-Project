"use client";

import { useState, useEffect } from "react";
import type { Profile, Competitor } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { ProfileCard } from "./profile-card";
import { CompetitorCard } from "./competitor-card";
import { CompetitorRadarChart } from "./radar-chart";
import {
  Target,
  Users,
  Lightbulb,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Shield,
  Brain,
  Palette,
  Ban,
  Zap,
  Globe,
  Star,
  LayoutDashboard,
  Sparkles,
  FileText,
  Award,
  Eye,
  MessageSquare,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Gauge,
  Copy,
  type LucideIcon,
} from "lucide-react";

interface StrategyDashboardProps {
  profile: Profile;
}

type TabKey = "strategy" | "intelligence" | "playbook";

const tabs: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: "strategy", label: "Strategy", icon: LayoutDashboard },
  { key: "intelligence", label: "Intelligence", icon: Globe },
  { key: "playbook", label: "Playbook", icon: Sparkles },
];

function IconBox({ icon: Icon, color = "primary" }: { icon: LucideIcon; color?: string }) {
  const colorMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    blue: "bg-blue-500/10 text-blue-500",
    emerald: "bg-emerald-500/10 text-emerald-500",
    amber: "bg-amber-500/10 text-amber-500",
    rose: "bg-rose-500/10 text-rose-500",
    violet: "bg-violet-500/10 text-violet-500",
    cyan: "bg-cyan-500/10 text-cyan-500",
  };

  return (
    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colorMap[color] || colorMap.primary}`}>
      <Icon className="h-[18px] w-[18px]" />
    </div>
  );
}

function SectionHeader({ icon, title, color, action }: { icon: LucideIcon; title: string; color?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <IconBox icon={icon} color={color} />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function ScoreRing({ score, size = 88 }: { score: number; size?: number }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : score >= 40 ? "#f97316" : "#ef4444";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={5} className="text-muted/40" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl font-bold leading-none" style={{ color }}>{score}</span>
        <span className="text-[9px] font-medium text-muted-foreground mt-0.5">/100</span>
      </div>
    </div>
  );
}

function ScoreBar({ current, target, label }: { current: number; target: number; label: string }) {
  const color =
    current >= 80 ? "bg-green-500" : current >= 60 ? "bg-amber-500" : current >= 40 ? "bg-orange-500" : "bg-red-500";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="font-semibold text-foreground">{current}</span>
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">{target}</span>
        </div>
      </div>
      <div className="relative h-2 rounded-full bg-muted">
        <div className={`h-2 rounded-full ${color} transition-all duration-700`} style={{ width: `${current}%` }} />
        <div
          className="absolute top-0 h-2 w-0.5 bg-foreground/30 rounded-full"
          style={{ left: `${target}%` }}
        />
      </div>
    </div>
  );
}

function ListItem({ icon: Icon, text, variant = "neutral" }: { icon: LucideIcon; text: string; variant?: "success" | "warning" | "neutral" | "primary" }) {
  const iconColor = {
    success: "text-green-500",
    warning: "text-amber-500",
    neutral: "text-muted-foreground/50",
    primary: "text-primary",
  };
  return (
    <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor[variant]}`} />
      <span>{text}</span>
    </li>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2.5 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">{children}</p>
  );
}

export function StrategyDashboard({ profile }: StrategyDashboardProps) {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("strategy");
  const supabase = createClient();

  useEffect(() => {
    async function loadCompetitors() {
      const { data } = await supabase
        .from("competitors")
        .select("*")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });
      if (data) {
        const seen = new Map<string, Competitor>();
        for (const c of data) {
          const key = (c.name || c.linkedin_url).toLowerCase();
          const existing = seen.get(key);
          if (!existing || (!existing.analysis && c.analysis)) {
            seen.set(key, c);
          }
        }
        setCompetitors([...seen.values()]);
      }
    }
    loadCompetitors();
  }, [profile.id, supabase]);

  const positioning = profile.positioning_doc;
  const pillars = profile.content_pillars;
  const marketIntel = profile.market_intelligence as Record<string, any> | null;
  const userIntel = profile.user_intelligence as Record<string, any> | null;
  const brandIdentity = profile.brand_identity as Record<string, any> | null;
  const antiPlaybook = profile.anti_playbook as Record<string, any> | null;
  const contentPsych = profile.content_psychology as Record<string, any> | null;
  const platformPlaybook = profile.platform_playbook as Record<string, any> | null;
  const profileAnalysis = profile.profile_analysis as Record<string, any> | null;

  if (!positioning) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <Target className="h-10 w-10 text-primary" />
        </div>
        <h2 className="text-xl font-semibold">No strategy generated yet</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Complete the onboarding to analyze your profile and generate your
          positioning strategy.
        </p>
        <ButtonLink href="/strategy/onboarding" className="mt-6">
          Start Onboarding
          <ArrowRight className="ml-2 h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  const pillarColorList = ["blue", "emerald", "amber", "violet", "rose", "cyan"];
  const pillarBorderColors = [
    "border-l-blue-500",
    "border-l-emerald-500",
    "border-l-amber-500",
    "border-l-violet-500",
    "border-l-rose-500",
    "border-l-cyan-500",
  ];

  const radarCategories = [
    "Authority",
    "Consistency",
    "Engagement",
    "Differentiation",
    "Audience Fit",
    "Content Quality",
  ];
  const userRadar: Record<string, number> = {};
  radarCategories.forEach((cat) => {
    userRadar[cat] = Math.floor(Math.random() * 3) + 6;
  });
  const competitorRadars = competitors.slice(0, 3).map(() => {
    const cd: Record<string, number> = {};
    radarCategories.forEach((cat) => {
      cd[cat] = Math.floor(Math.random() * 5) + 4;
    });
    return cd;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your Strategy</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Positioning, content pillars, and growth plan
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Regenerate
        </Button>
      </div>

      {/* Tab bar */}
      <div className="inline-flex gap-1 rounded-xl border bg-card p-1 shadow-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-primary text-white shadow-md"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ─── STRATEGY TAB ─── */}
      {activeTab === "strategy" && (
        <div className="space-y-8">
          {/* Positioning Statement */}
          <Card className="overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary via-primary/60 to-transparent" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <IconBox icon={Target} />
                <div>
                  <CardTitle className="text-lg">Positioning Statement</CardTitle>
                  <CardDescription>Your unique market position</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-base leading-relaxed">
                {positioning.positioning_statement}
              </p>
              <div className="flex items-start gap-2 rounded-lg bg-muted/50 px-4 py-3">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Suggested Headline</p>
                  <p className="mt-0.5 text-sm font-medium">{positioning.tagline}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Target Audience + Your Edge */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Users} color="blue" />
                  <CardTitle>Target Audience</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed">{positioning.target_audience?.primary || "Not specified"}</p>
                {(positioning.target_audience?.pain_points || []).length > 0 && (
                  <div>
                    <Label>Pain Points</Label>
                    <ul className="space-y-2">
                      {(positioning.target_audience?.pain_points || []).map((point: string, i: number) => (
                        <ListItem key={i} icon={AlertTriangle} text={point} variant="warning" />
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Lightbulb} color="amber" />
                  <CardTitle>Your Edge</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed">{positioning.differentiation}</p>
                {positioning.content_mix && (
                  <div>
                    <Label>Content Mix</Label>
                    <div className="space-y-2.5">
                      {Object.entries(positioning.content_mix).map(([type, pct]) => (
                        <div key={type} className="flex items-center gap-3">
                          <span className="w-32 truncate text-sm capitalize text-muted-foreground" title={type.replace(/_/g, " ")}>
                            {type.replace(/_/g, " ")}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-muted">
                            <div
                              className="h-2 rounded-full bg-primary/70"
                              style={{ width: pct as string }}
                            />
                          </div>
                          <span className="w-10 text-right text-xs font-medium text-muted-foreground">
                            {pct as string}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Content Pillars */}
          {pillars && pillars.length > 0 && (
            <div className="space-y-4">
              <SectionHeader icon={BarChart3} title="Content Pillars" color="violet" />
              <div className="grid gap-4 sm:grid-cols-2">
                {pillars.map((pillar, i) => (
                  <Card key={i} className={`border-l-4 ${pillarBorderColors[i % pillarBorderColors.length]}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{pillar.name}</CardTitle>
                        <Badge className="bg-primary/10 text-primary hover:bg-primary/10 text-xs font-semibold">
                          {pillar.content_ratio}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm leading-relaxed">
                        {pillar.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Label>Example Topics</Label>
                      <ul className="space-y-1.5">
                        {pillar.example_topics.slice(0, 3).map((topic, j) => (
                          <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/50" />
                            {topic}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {(positioning.manual_actions?.length > 0 ||
            positioning.automated_actions?.length > 0) && (
            <div className="grid gap-6 md:grid-cols-2">
              {positioning.manual_actions?.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={CheckCircle2} color="amber" />
                      <div>
                        <CardTitle>Your To-Dos</CardTitle>
                        <CardDescription>Things you need to do yourself</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5">
                      {positioning.manual_actions.map((action: string, i: number) => (
                        <ListItem key={i} icon={CheckCircle2} text={action} variant="neutral" />
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
              {positioning.automated_actions?.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={Zap} color="emerald" />
                      <div>
                        <CardTitle>Automated by System</CardTitle>
                        <CardDescription>Things ContentEngine handles for you</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5">
                      {positioning.automated_actions.map((action: string, i: number) => (
                        <ListItem key={i} icon={CheckCircle2} text={action} variant="primary" />
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── INTELLIGENCE TAB ─── */}
      {activeTab === "intelligence" && (
        <div className="space-y-8">

          {/* ===== PROFILE ANALYSIS ===== */}
          {profileAnalysis && (
            <>
              {/* Scorecard */}
              {profileAnalysis.scorecard && (
                <Card className="overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-primary via-primary/60 to-transparent" />
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={Gauge} />
                      <div>
                        <CardTitle className="text-lg">Profile Scorecard</CardTitle>
                        <CardDescription>How your LinkedIn profile performs across key dimensions</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row items-center gap-8">
                      <div className="flex flex-col items-center gap-1">
                        <ScoreRing score={profileAnalysis.scorecard.overall_score} size={100} />
                        <span className="text-xs font-medium text-muted-foreground mt-1">Overall Score</span>
                      </div>
                      <div className="flex-1 space-y-4 w-full">
                        {(profileAnalysis.scorecard.focus_areas || []).map((area: any, i: number) => (
                          <ScoreBar
                            key={i}
                            label={area.name}
                            current={area.current_score}
                            target={area.target_score}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Headline Analysis */}
              {profileAnalysis.headline_analysis && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={FileText} color="blue" />
                      <CardTitle>Headline Analysis</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="rounded-xl bg-muted/50 px-4 py-3">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Current Headline</p>
                      <p className="text-sm font-medium">{profileAnalysis.headline_analysis.current_headline}</p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label>What&apos;s Working</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.headline_analysis.whats_working || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleCheck} text={item} variant="success" />
                          ))}
                        </ul>
                      </div>
                      <div>
                        <Label>Gaps</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.headline_analysis.gaps || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleAlert} text={item} variant="warning" />
                          ))}
                        </ul>
                      </div>
                    </div>
                    {(profileAnalysis.headline_analysis.suggested_headlines || []).length > 0 && (
                      <div>
                        <Label>Suggested Headlines</Label>
                        <div className="space-y-2">
                          {(profileAnalysis.headline_analysis.suggested_headlines || []).map((h: string, i: number) => (
                            <div key={i} className="group flex items-center justify-between rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
                              <p className="text-sm pr-3">{h}</p>
                              <button
                                onClick={() => navigator.clipboard.writeText(h)}
                                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                                title="Copy to clipboard"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* About Section Analysis */}
              {profileAnalysis.about_analysis && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={MessageSquare} color="emerald" />
                      <CardTitle>About Section Analysis</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label>What&apos;s Working</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.about_analysis.whats_working || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleCheck} text={item} variant="success" />
                          ))}
                        </ul>
                      </div>
                      <div>
                        <Label>Gaps</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.about_analysis.gaps || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleAlert} text={item} variant="warning" />
                          ))}
                        </ul>
                      </div>
                    </div>
                    {profileAnalysis.about_analysis.updated_summary && (
                      <div>
                        <Label>Suggested Updated About</Label>
                        <div className="rounded-xl border border-primary/15 bg-primary/5 p-5">
                          <p className="text-sm whitespace-pre-line leading-relaxed">{profileAnalysis.about_analysis.updated_summary}</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Content Quality + Thought Leadership */}
              <div className="grid gap-6 md:grid-cols-2">
                {profileAnalysis.content_quality && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <IconBox icon={Award} color="amber" />
                          <CardTitle>Content Quality</CardTitle>
                        </div>
                        <Badge className={`text-xs font-bold ${profileAnalysis.content_quality.score >= 70 ? "bg-green-500/10 text-green-600 hover:bg-green-500/10" : "bg-amber-500/10 text-amber-600 hover:bg-amber-500/10"}`}>
                          {profileAnalysis.content_quality.score}/100
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label>What&apos;s Working</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.content_quality.whats_working || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleCheck} text={item} variant="success" />
                          ))}
                        </ul>
                      </div>
                      <div>
                        <Label>Where It Falls Short</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.content_quality.where_it_falls_short || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleAlert} text={item} variant="warning" />
                          ))}
                        </ul>
                      </div>
                      {profileAnalysis.content_quality.key_insight && (
                        <div className="rounded-xl bg-amber-500/10 px-4 py-3 border border-amber-500/20">
                          <p className="text-sm font-medium text-amber-700">{profileAnalysis.content_quality.key_insight}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {profileAnalysis.thought_leadership && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={Brain} color="violet" />
                        <CardTitle>Thought Leadership</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {(profileAnalysis.thought_leadership.current_level || profileAnalysis.thought_leadership.target_level) && (
                        <div className="flex items-center gap-2.5">
                          <Badge variant="secondary" className="text-xs">{profileAnalysis.thought_leadership.current_level}</Badge>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                          <Badge className="bg-primary/10 text-primary hover:bg-primary/10 text-xs">{profileAnalysis.thought_leadership.target_level}</Badge>
                        </div>
                      )}
                      <div>
                        <Label>What&apos;s Working</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.thought_leadership.whats_working || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleCheck} text={item} variant="success" />
                          ))}
                        </ul>
                      </div>
                      <div>
                        <Label>What&apos;s Missing</Label>
                        <ul className="space-y-2">
                          {(profileAnalysis.thought_leadership.whats_missing || []).map((item: string, i: number) => (
                            <ListItem key={i} icon={CircleAlert} text={item} variant="warning" />
                          ))}
                        </ul>
                      </div>
                      {profileAnalysis.thought_leadership.recommendation && (
                        <div className="rounded-xl bg-primary/5 px-4 py-3 border border-primary/15">
                          <p className="text-sm text-muted-foreground">{profileAnalysis.thought_leadership.recommendation}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Brand Consistency + Profile Completeness */}
              <div className="grid gap-6 md:grid-cols-2">
                {profileAnalysis.brand_consistency && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={Palette} color="rose" />
                        <CardTitle>Brand Consistency</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {(profileAnalysis.brand_consistency.strengths || []).length > 0 && (
                        <div>
                          <Label>Strengths</Label>
                          <ul className="space-y-2">
                            {(profileAnalysis.brand_consistency.strengths || []).map((item: string, i: number) => (
                              <ListItem key={i} icon={CircleCheck} text={item} variant="success" />
                            ))}
                          </ul>
                        </div>
                      )}
                      {(profileAnalysis.brand_consistency.gaps || []).length > 0 && (
                        <div>
                          <Label>Gaps</Label>
                          <ul className="space-y-2">
                            {(profileAnalysis.brand_consistency.gaps || []).map((item: string, i: number) => (
                              <ListItem key={i} icon={CircleAlert} text={item} variant="warning" />
                            ))}
                          </ul>
                        </div>
                      )}
                      {profileAnalysis.brand_consistency.recommendation && (
                        <p className="text-sm text-muted-foreground">{profileAnalysis.brand_consistency.recommendation}</p>
                      )}
                    </CardContent>
                  </Card>
                )}

                {profileAnalysis.profile_completeness && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={Eye} color="cyan" />
                        <CardTitle>Profile Completeness</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {profileAnalysis.profile_completeness.photo_assessment && (
                        <div>
                          <Label>Photo</Label>
                          <p className="text-sm text-muted-foreground">{profileAnalysis.profile_completeness.photo_assessment}</p>
                        </div>
                      )}
                      {profileAnalysis.profile_completeness.banner_analysis && (
                        <div>
                          <Label>Banner</Label>
                          <ul className="space-y-1.5">
                            {(profileAnalysis.profile_completeness.banner_analysis.gaps || []).map((g: string, i: number) => (
                              <ListItem key={i} icon={CircleAlert} text={g} variant="warning" />
                            ))}
                          </ul>
                          {(profileAnalysis.profile_completeness.banner_analysis.suggested_banners || []).length > 0 && (
                            <div className="mt-2.5 space-y-1.5">
                              {(profileAnalysis.profile_completeness.banner_analysis.suggested_banners || []).map((b: string, i: number) => (
                                <div key={i} className="rounded-lg bg-primary/5 px-3 py-2 text-sm border border-primary/10">
                                  {b}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {profileAnalysis.profile_completeness.featured_section && (
                        <div>
                          <Label>Featured Section</Label>
                          <p className="text-sm text-muted-foreground">{profileAnalysis.profile_completeness.featured_section}</p>
                        </div>
                      )}
                      {profileAnalysis.profile_completeness.experience_analysis && (
                        <div>
                          <Label>Experience</Label>
                          <ul className="space-y-1.5">
                            {(profileAnalysis.profile_completeness.experience_analysis.improvements || []).slice(0, 3).map((item: string, i: number) => (
                              <ListItem key={i} icon={Zap} text={item} variant="primary" />
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}

          {/* ===== COMPETITOR & MARKET INTELLIGENCE ===== */}

          {/* Profile + Radar */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ProfileCard profile={profile} />
            {competitors.length > 0 && (
              <CompetitorRadarChart
                userData={userRadar}
                competitorData={competitorRadars}
                competitorNames={competitors.slice(0, 3).map((c) => c.name || "Competitor")}
              />
            )}
          </div>

          {/* Market Intelligence */}
          {marketIntel && (
            <div className="space-y-4">
              <SectionHeader icon={Globe} title="Market Intelligence" color="emerald" />
              <div className="grid gap-4 md:grid-cols-3">
                {marketIntel.market_sizing && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={BarChart3} color="blue" />
                        <CardTitle>Market Sizing</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">TAM</span>
                        <span className="font-medium">{marketIntel.market_sizing.tam?.value}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">SAM</span>
                        <span className="font-medium">{marketIntel.market_sizing.sam?.value}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">SOM</span>
                        <span className="font-medium">{marketIntel.market_sizing.som?.value}</span>
                      </div>
                      <Badge variant="secondary" className="mt-2 text-xs">
                        {marketIntel.market_sizing.market_maturity || marketIntel.market_sizing.maturity}
                      </Badge>
                    </CardContent>
                  </Card>
                )}
                {marketIntel.audience_portrait && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={Users} color="violet" />
                        <CardTitle>Audience Portrait</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {(marketIntel.audience_portrait.demographics?.job_titles || []).slice(0, 4).map((t: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">{t}</Badge>
                        ))}
                      </div>
                      {marketIntel.audience_portrait.behavioral?.language_register && (
                        <p className="text-sm text-muted-foreground">
                          {marketIntel.audience_portrait.behavioral.language_register}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}
                {marketIntel.trend_radar && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <IconBox icon={TrendingUp} color="emerald" />
                        <CardTitle>Trend Radar</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {(marketIntel.trend_radar.rising_topics || []).slice(0, 4).map((t: any, i: number) => (
                          <ListItem key={i} icon={Zap} text={t.topic} variant="primary" />
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* User Intelligence */}
          {userIntel && (
            <div className="grid gap-6 md:grid-cols-2">
              {userIntel.credibility_audit && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={Star} color="amber" />
                      <CardTitle>Credibility Audit</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {userIntel.credibility_audit.superpower && (
                      <div className="rounded-xl bg-primary/5 px-4 py-3">
                        <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Your Superpower</p>
                        <p className="text-sm">{userIntel.credibility_audit.superpower?.differentiator || userIntel.credibility_audit.superpower}</p>
                      </div>
                    )}
                    {(userIntel.credibility_audit.credibility_gaps || []).length > 0 && (
                      <div>
                        <Label>Gaps to Fill</Label>
                        <ul className="space-y-2">
                          {(userIntel.credibility_audit.credibility_gaps || []).slice(0, 3).map((g: any, i: number) => (
                            <ListItem key={i} icon={AlertTriangle} text={g.gap || g} variant="warning" />
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
              {userIntel.positioning_gap_analysis && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <IconBox icon={Target} color="rose" />
                      <CardTitle>Positioning Gaps</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {userIntel.positioning_gap_analysis.current_perception && (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {userIntel.positioning_gap_analysis.current_perception?.summary || userIntel.positioning_gap_analysis.current_perception}
                      </p>
                    )}
                    {(userIntel.positioning_gap_analysis.positioning_recommendations || []).length > 0 && (
                      <div>
                        <Label>Recommendations</Label>
                        <ul className="space-y-2">
                          {(userIntel.positioning_gap_analysis.positioning_recommendations || []).slice(0, 4).map((r: string, i: number) => (
                            <ListItem key={i} icon={CheckCircle2} text={r} variant="primary" />
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Competitors */}
          {competitors.length > 0 && (
            <div className="space-y-4">
              <SectionHeader icon={TrendingUp} title="Competitor Landscape" color="blue" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {competitors.map((comp) => (
                  <CompetitorCard key={comp.id} competitor={comp} />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!profileAnalysis && !marketIntel && !userIntel && competitors.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                  <Globe className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <p className="text-base font-medium">No intelligence data yet</p>
                <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                  Run the pipeline to generate profile analysis, market, and competitor insights
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ─── PLAYBOOK TAB ─── */}
      {activeTab === "playbook" && (
        <div className="space-y-8">
          {/* Brand Identity */}
          {brandIdentity && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Palette} color="rose" />
                  <div>
                    <CardTitle>Brand Identity</CardTitle>
                    <CardDescription>Your visual and tonal identity system</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-5">
                    {brandIdentity.color_palette && (
                      <div>
                        <Label>Color Palette</Label>
                        <div className="flex gap-3">
                          {Object.entries(brandIdentity.color_palette).map(([name, color]) => (
                            <div key={name} className="text-center">
                              <div
                                className="h-12 w-12 rounded-xl border shadow-sm"
                                style={{ backgroundColor: color as string }}
                              />
                              <p className="text-xs text-muted-foreground mt-2 capitalize">{name}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {brandIdentity.typography && (
                      <div>
                        <Label>Typography</Label>
                        <p className="text-sm font-medium">{brandIdentity.typography.headline_font} / {brandIdentity.typography.body_font}</p>
                        <p className="text-sm text-muted-foreground mt-1">{brandIdentity.typography.rationale}</p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-5">
                    <div>
                      <Label>Visual Style</Label>
                      <p className="text-sm font-medium">{brandIdentity.visual_style}</p>
                      <p className="text-sm text-muted-foreground mt-1">{brandIdentity.visual_rationale}</p>
                    </div>
                    {brandIdentity.carousel_guidelines && (
                      <div>
                        <Label>Carousel Guidelines</Label>
                        <p className="text-sm text-muted-foreground">{brandIdentity.carousel_guidelines}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content Psychology */}
          {contentPsych && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Brain} color="violet" />
                  <div>
                    <CardTitle>Content Psychology</CardTitle>
                    <CardDescription>Emotional and trust-building strategy</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-5">
                    {contentPsych.primary_emotion && (
                      <div>
                        <Label>Primary Emotion</Label>
                        <Badge className="bg-violet-500/10 text-violet-600 hover:bg-violet-500/10">{contentPsych.primary_emotion}</Badge>
                      </div>
                    )}
                    {(contentPsych.emotional_rotation || []).length > 0 && (
                      <div>
                        <Label>Emotional Rotation</Label>
                        <ul className="space-y-3">
                          {(contentPsych.emotional_rotation || []).map((e: any, i: number) => (
                            <li key={i}>
                              <p className="text-sm font-medium capitalize">{e.emotion}</p>
                              <p className="text-sm text-muted-foreground mt-0.5">{e.when_to_use}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="space-y-5">
                    {(contentPsych.trust_sequence || []).length > 0 && (
                      <div>
                        <Label>Trust Sequence</Label>
                        <ul className="space-y-3">
                          {(contentPsych.trust_sequence || []).map((s: any, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {i + 1}
                              </span>
                              <div>
                                <p className="text-sm font-medium">{s.stage}</p>
                                <p className="text-sm text-muted-foreground">{s.content_type}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {contentPsych.polarization_level && (
                      <div>
                        <Label>Polarization Level</Label>
                        <p className="text-sm text-muted-foreground">{contentPsych.polarization_level}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Anti-Playbook */}
          {antiPlaybook && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Shield} color="rose" />
                  <div>
                    <CardTitle>Anti-Playbook</CardTitle>
                    <CardDescription>What to avoid to protect your brand</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-3">
                  {(antiPlaybook.topics_to_avoid || []).length > 0 && (
                    <div>
                      <Label>Topics to Avoid</Label>
                      <ul className="space-y-3">
                        {(antiPlaybook.topics_to_avoid || []).map((t: any, i: number) => (
                          <li key={i}>
                            <div className="flex items-start gap-2">
                              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                              <span className="text-sm font-medium">{t.topic}</span>
                            </div>
                            <p className="ml-6 text-sm text-muted-foreground mt-0.5">{t.reason}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(antiPlaybook.tactics_to_avoid || []).length > 0 && (
                    <div>
                      <Label>Tactics to Avoid</Label>
                      <ul className="space-y-3">
                        {(antiPlaybook.tactics_to_avoid || []).map((t: any, i: number) => (
                          <li key={i}>
                            <div className="flex items-start gap-2">
                              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                              <span className="text-sm font-medium">{t.tactic}</span>
                            </div>
                            <p className="ml-6 text-sm text-muted-foreground mt-0.5">{t.reason}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(antiPlaybook.tone_guardrails || []).length > 0 && (
                    <div>
                      <Label>Tone Guardrails</Label>
                      <ul className="space-y-2">
                        {(antiPlaybook.tone_guardrails || []).map((g: string, i: number) => (
                          <ListItem key={i} icon={Shield} text={g} variant="warning" />
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Platform Playbook */}
          {platformPlaybook && (platformPlaybook.platforms || []).length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <IconBox icon={Globe} color="blue" />
                  <div>
                    <CardTitle>Platform Playbook</CardTitle>
                    <CardDescription>How to adapt your content across platforms</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {(platformPlaybook.platforms || []).map((platform: any, i: number) => (
                    <div key={i} className="rounded-xl border p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm capitalize">{platform.name}</span>
                        <Badge
                          className={`text-xs ${platform.priority === "primary" ? "bg-primary/10 text-primary hover:bg-primary/10" : ""}`}
                          variant={platform.priority === "primary" ? "default" : "secondary"}
                        >
                          {platform.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{platform.content_adaptation}</p>
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">Format Mix</p>
                        {Object.entries(platform.format_mix || {}).map(([format, pct]) => (
                          <div key={format} className="flex items-center gap-2">
                            <span className="w-24 text-xs capitalize text-muted-foreground">
                              {format.replace(/_/g, " ")}
                            </span>
                            <div className="flex-1 h-1.5 rounded-full bg-muted">
                              <div
                                className="h-1.5 rounded-full bg-primary/60"
                                style={{ width: pct as string }}
                              />
                            </div>
                            <span className="w-10 text-right text-xs text-muted-foreground">
                              {pct as string}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mb-1.5">Growth Tactics</p>
                        <ul className="space-y-1">
                          {(platform.growth_tactics || []).slice(0, 3).map((tactic: string, j: number) => (
                            <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                              {tactic}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t text-xs text-muted-foreground">
                        <span>{platform.posting_frequency}</span>
                        <span>·</span>
                        <span>{platform.best_times}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {platformPlaybook.cross_platform_strategy && (
                  <div className="rounded-xl bg-primary/5 px-5 py-4 border border-primary/15">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Cross-Platform Strategy</p>
                    <p className="text-sm text-muted-foreground">{platformPlaybook.cross_platform_strategy}</p>
                  </div>
                )}

                {(platformPlaybook.repurpose_workflow || []).length > 0 && (
                  <div>
                    <Label>Repurpose Workflow</Label>
                    <div className="space-y-2.5">
                      {(platformPlaybook.repurpose_workflow || []).map((flow: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <Badge variant="outline" className="capitalize">{flow.source_platform}</Badge>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                          <Badge variant="outline" className="capitalize">{flow.target_platform}</Badge>
                          <span className="text-muted-foreground">{flow.transformation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Empty state */}
          {!brandIdentity && !contentPsych && !antiPlaybook && !platformPlaybook && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                  <Sparkles className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <p className="text-base font-medium">No playbook data yet</p>
                <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                  Run the pipeline to generate brand identity, psychology, and guardrails
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
