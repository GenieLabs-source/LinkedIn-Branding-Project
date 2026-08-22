"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Check,
  Zap,
  Sparkles,
  Crown,
  Building2,
  ArrowLeft,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Script from "next/script";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const COST_BREAKDOWN = {
  llm: {
    label: "AI Writing & Strategy",
    detail: "Claude Sonnet 4 via OpenRouter",
    perPipeline: 0.45,
    perPost: 0.08,
  },
  scoring: {
    label: "Content Scoring",
    detail: "DeepSeek V3 via OpenRouter",
    perPipeline: 0.12,
    perPost: 0.02,
  },
  research: {
    label: "Competitor & Trend Research",
    detail: "Llama 4 Maverick + Tavily Search",
    perPipeline: 0.35,
    perPost: 0,
  },
  tavily: {
    label: "Web Search (Tavily)",
    detail: "~25 searches per pipeline run",
    perPipeline: 0.25,
    perPost: 0,
  },
  image: {
    label: "Image Generation",
    detail: "Flux 2 Schnell via fal.ai",
    perImage: 0.003,
  },
  video: {
    label: "Video Generation",
    detail: "Wan 2.1 via fal.ai",
    perVideo: 0.08,
  },
  repurpose: {
    label: "Multi-Platform Repurpose",
    detail: "DeepSeek V3 via OpenRouter",
    perPost: 0.01,
  },
};

const PLANS = [
  {
    name: "Free",
    icon: Zap,
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: "Try ContentEngine with limited access",
    costPerUser: 0,
    features: [
      "1 strategy generation",
      "5 AI posts per month",
      "Basic content scoring",
      "Text posts only",
      "1 competitor analysis",
    ],
    limits: {
      pipelines: 1,
      posts: 5,
      images: 0,
      videos: 0,
      competitors: 1,
      repurpose: false,
      calendar: false,
      autoPublish: false,
    },
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Creator",
    icon: Sparkles,
    monthlyPrice: 29,
    yearlyPrice: 24,
    description: "For individual creators building their brand",
    costPerUser: 6.5,
    features: [
      "2 strategy runs per month",
      "30 AI posts per month",
      "AI image generation",
      "Content calendar",
      "5 competitor analyses",
      "Voice profile matching",
      "Multi-platform repurpose",
      "LinkedIn auto-publish",
    ],
    limits: {
      pipelines: 2,
      posts: 30,
      images: 20,
      videos: 0,
      competitors: 5,
      repurpose: true,
      calendar: true,
      autoPublish: true,
    },
    cta: "Start Creating",
    highlighted: true,
  },
  {
    name: "Pro",
    icon: Crown,
    monthlyPrice: 79,
    yearlyPrice: 66,
    description: "For serious creators and small teams",
    costPerUser: 18,
    features: [
      "Weekly strategy refresh",
      "100 AI posts per month",
      "AI image + video generation",
      "Advanced content calendar",
      "15 competitor analyses",
      "Voice profile matching",
      "Multi-platform repurpose",
      "LinkedIn auto-publish",
      "Priority AI processing",
      "Score history & analytics",
    ],
    limits: {
      pipelines: 4,
      posts: 100,
      images: 60,
      videos: 10,
      competitors: 15,
      repurpose: true,
      calendar: true,
      autoPublish: true,
    },
    cta: "Go Pro",
    highlighted: false,
  },
  {
    name: "Scale",
    icon: Building2,
    monthlyPrice: 199,
    yearlyPrice: 166,
    description: "For agencies and teams managing multiple brands",
    costPerUser: 45,
    features: [
      "Unlimited strategy runs",
      "Unlimited AI posts",
      "AI image + video generation",
      "Advanced content calendar",
      "Unlimited competitor analyses",
      "Voice profile matching",
      "Multi-platform repurpose",
      "LinkedIn auto-publish",
      "Priority AI processing",
      "Score history & analytics",
      "Team collaboration (coming soon)",
      "API access (coming soon)",
    ],
    limits: {
      pipelines: -1,
      posts: -1,
      images: -1,
      videos: -1,
      competitors: -1,
      repurpose: true,
      calendar: true,
      autoPublish: true,
    },
    cta: "Contact Sales",
    highlighted: false,
  },
];

const PLAN_IDS: Record<string, string> = {
  Free: "free",
  Creator: "creator",
  Pro: "pro",
  Scale: "scale",
};

export default function PricingPage() {
  const [yearly, setYearly] = useState(false);
  const [showCosts, setShowCosts] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSubscribe = useCallback(
    async (planName: string) => {
      const planId = PLAN_IDS[planName];
      if (!planId || planId === "free") return;

      if (planId === "scale") {
        window.location.href = "mailto:prajesh@genielabs.co?subject=ContentEngine Scale Plan";
        return;
      }

      setLoadingPlan(planName);
      try {
        const res = await fetch("/api/razorpay/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId, yearly }),
        });

        const data = await res.json();
        if (data.subscriptionId) {
          const options = {
            key: data.razorpayKeyId,
            subscription_id: data.subscriptionId,
            name: data.name,
            description: data.description,
            prefill: data.prefill,
            theme: { color: "#8C57FF" },
            handler: () => {
              toast.success("Subscription activated!");
              window.location.reload();
            },
            modal: {
              ondismiss: () => setLoadingPlan(null),
            },
          };

          const rzp = new (window as unknown as Record<string, unknown> & { Razorpay: new (opts: typeof options) => { open: () => void } }).Razorpay(options);
          rzp.open();
        } else {
          toast.error(data.error || "Failed to create subscription");
        }
      } catch {
        toast.error("Something went wrong. Try again.");
      } finally {
        setLoadingPlan(null);
      }
    },
    [yearly]
  );

  return (
    <TooltipProvider>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="space-y-8">
        {/* Header */}
        <div>
          <Link
            href="/settings"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Settings
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Pricing</h1>
          <p className="text-sm text-muted-foreground">
            Choose the plan that fits your content ambitions
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3">
          <Label
            className={cn(
              "text-sm",
              !yearly && "font-semibold text-foreground"
            )}
          >
            Monthly
          </Label>
          <Switch checked={yearly} onCheckedChange={setYearly} />
          <Label
            className={cn(
              "text-sm",
              yearly && "font-semibold text-foreground"
            )}
          >
            Yearly
          </Label>
          {yearly && (
            <Badge
              variant="outline"
              className="border-green-500/30 text-green-400"
            >
              Save 17%
            </Badge>
          )}
        </div>

        {/* Plan cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;
            const PlanIcon = plan.icon;

            return (
              <Card
                key={plan.name}
                className={cn(
                  "relative flex flex-col",
                  plan.highlighted &&
                    "border-primary/50 shadow-lg shadow-primary/10"
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <PlanIcon className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                  </div>
                  <CardDescription className="text-xs">
                    {plan.description}
                  </CardDescription>
                  <div className="pt-2">
                    <span className="text-3xl font-bold">
                      ${price}
                    </span>
                    {price > 0 && (
                      <span className="text-sm text-muted-foreground">
                        /mo
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <ul className="flex-1 space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={cn(
                      "mt-6 w-full",
                      !plan.highlighted && "variant-outline"
                    )}
                    variant={plan.highlighted ? "default" : "outline"}
                    onClick={() => handleSubscribe(plan.name)}
                    disabled={
                      plan.monthlyPrice === 0 || loadingPlan === plan.name
                    }
                  >
                    {loadingPlan === plan.name ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {plan.monthlyPrice === 0 ? "Current Plan" : plan.cta}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Separator />

        {/* Cost transparency section */}
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Cost Transparency</h2>
              <p className="text-sm text-muted-foreground">
                Our actual per-operation costs — what it takes to run your AI
                pipeline
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm text-muted-foreground">
                Show costs
              </Label>
              <Switch checked={showCosts} onCheckedChange={setShowCosts} />
            </div>
          </div>

          {showCosts && (
            <div className="mt-4 space-y-4">
              {/* Per-pipeline costs */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">
                    Per Strategy Pipeline Run
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Full pipeline: competitor research + strategy + voice
                    profile + calendar + post generation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(COST_BREAKDOWN)
                      .filter(([, v]) => "perPipeline" in v && v.perPipeline > 0)
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span>{value.label}</span>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3 w-3 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{value.detail}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="font-mono text-muted-foreground">
                            $
                            {"perPipeline" in value
                              ? value.perPipeline.toFixed(2)
                              : "—"}
                          </span>
                        </div>
                      ))}
                    <Separator />
                    <div className="flex items-center justify-between font-medium">
                      <span>Total per pipeline</span>
                      <span className="font-mono">
                        $
                        {Object.values(COST_BREAKDOWN)
                          .reduce(
                            (sum, v) =>
                              sum + ("perPipeline" in v ? v.perPipeline : 0),
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Per-post costs */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">
                    Per Post Generation
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Writer + scorer feedback loop (up to 3 rounds) +
                    repurpose
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(COST_BREAKDOWN)
                      .filter(([, v]) => "perPost" in v && v.perPost > 0)
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span>{value.label}</span>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3 w-3 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{value.detail}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="font-mono text-muted-foreground">
                            ${"perPost" in value ? value.perPost.toFixed(3) : "—"}
                          </span>
                        </div>
                      ))}
                    <Separator />
                    <div className="flex items-center justify-between font-medium">
                      <span>Total per post (text)</span>
                      <span className="font-mono">
                        $
                        {Object.values(COST_BREAKDOWN)
                          .reduce(
                            (sum, v) =>
                              sum + ("perPost" in v ? v.perPost : 0),
                            0
                          )
                          .toFixed(3)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Media costs */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Media Generation</CardTitle>
                  <CardDescription className="text-xs">
                    Image and video generation via fal.ai
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>Image (Flux 2 Schnell)</span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>1024x1024 or 1344x768, ~2s generation</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        $0.003
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>Banner (Seedream 3.0)</span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>1584x396 LinkedIn banner with text</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        $0.010
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>Video Reel (Wan 2.1)</span>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>720p, 5-second clip from image or text</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        $0.080
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Margin summary */}
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">
                    Estimated Margins by Plan
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Assuming average usage within plan limits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {PLANS.filter((p) => p.monthlyPrice > 0).map((plan) => {
                      const revenue = yearly
                        ? plan.yearlyPrice
                        : plan.monthlyPrice;
                      const cost = plan.costPerUser;
                      const margin = revenue - cost;
                      const marginPct = ((margin / revenue) * 100).toFixed(0);

                      return (
                        <div key={plan.name} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">{plan.name}</span>
                            <span className="text-green-400">
                              {marginPct}% margin
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              Revenue: ${revenue}/mo — Cost: ~${cost.toFixed(2)}
                              /mo
                            </span>
                            <span className="font-mono text-green-400">
                              +${margin.toFixed(2)}/mo profit
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-green-500"
                              style={{
                                width: `${Math.min(Number(marginPct), 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
