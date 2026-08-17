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
import { ContentCalendarView } from "./content-calendar";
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
} from "lucide-react";

interface StrategyDashboardProps {
  profile: Profile;
}

export function StrategyDashboard({ profile }: StrategyDashboardProps) {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function loadCompetitors() {
      const { data } = await supabase
        .from("competitors")
        .select("*")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: true });
      if (data) setCompetitors(data);
    }
    loadCompetitors();
  }, [profile.id, supabase]);

  const positioning = profile.positioning_doc;
  const pillars = profile.content_pillars;
  const plan = profile.content_plan;

  if (!positioning) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Target className="mb-4 h-12 w-12 text-muted-foreground" />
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

  const pillarColors = [
    "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "bg-amber-500/10 text-amber-400 border-amber-500/20",
    "bg-violet-500/10 text-violet-400 border-violet-500/20",
    "bg-rose-500/10 text-rose-400 border-rose-500/20",
    "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your Strategy</h1>
          <p className="text-sm text-muted-foreground">
            Positioning, content pillars, and growth plan
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Regenerate
        </Button>
      </div>

      {/* Positioning Statement */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="h-5 w-5 text-primary" />
            Positioning
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-medium leading-relaxed">
            {positioning.positioning_statement}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Suggested headline:{" "}
            <span className="font-medium text-foreground">
              {positioning.tagline}
            </span>
          </p>
        </CardContent>
      </Card>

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

      {/* Target Audience + Differentiation */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              Target Audience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">{positioning.target_audience.primary}</p>
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Pain Points
              </p>
              <ul className="space-y-1">
                {positioning.target_audience.pain_points.map((point, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lightbulb className="h-5 w-5 text-primary" />
              Your Edge
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">{positioning.differentiation}</p>
            {positioning.content_mix && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Content Mix
                </p>
                <div className="space-y-1.5">
                  {Object.entries(positioning.content_mix).map(([type, pct]) => (
                    <div key={type} className="flex items-center gap-2">
                      <span className="w-20 text-xs capitalize text-muted-foreground">
                        {type}
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-primary/60"
                          style={{ width: pct }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-muted-foreground">
                        {pct}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Competitors */}
      {competitors.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Competitor Landscape
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {competitors.map((comp) => (
              <CompetitorCard key={comp.id} competitor={comp} />
            ))}
          </div>
        </div>
      )}

      {/* Content Pillars */}
      {pillars && pillars.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">Content Pillars</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar, i) => (
              <Card key={i} className="relative overflow-hidden">
                <div
                  className={`absolute left-0 top-0 h-full w-1 ${
                    pillarColors[i % pillarColors.length].split(" ")[0]
                  }`}
                />
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{pillar.name}</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {pillar.content_ratio}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {pillar.example_topics.slice(0, 3).map((topic, j) => (
                      <Badge
                        key={j}
                        variant="outline"
                        className="text-xs font-normal"
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>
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
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your To-Dos</CardTitle>
                <CardDescription className="text-xs">
                  Things you need to do yourself
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {positioning.manual_actions.map((action, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
                      {action}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
          {positioning.automated_actions?.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Automated by System</CardTitle>
                <CardDescription className="text-xs">
                  Things ContentEngine handles for you
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {positioning.automated_actions.map((action, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      {action}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Content Calendar */}
      {plan && pillars && (
        <ContentCalendarView plan={plan} pillars={pillars} />
      )}

      {/* CTA */}
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-between py-6">
          <div>
            <p className="font-medium">Ready to create content?</p>
            <p className="text-sm text-muted-foreground">
              Use your strategy to generate aligned posts
            </p>
          </div>
          <ButtonLink href="/content">
            Start Creating
            <ArrowRight className="ml-2 h-4 w-4" />
          </ButtonLink>
        </CardContent>
      </Card>
    </div>
  );
}
