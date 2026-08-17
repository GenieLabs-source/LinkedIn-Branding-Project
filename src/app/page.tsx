import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import {
  Zap,
  Target,
  FileText,
  BarChart3,
  ArrowRight,
  Sparkles,
  Users,
  Eye,
  CalendarDays,
  TrendingUp,
  Check,
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Strategy First",
    description:
      "Analyze your profile, competitors, and goals before writing a single word. Know your positioning before you post.",
    color: "#8C57FF",
    bg: "rgba(140, 87, 255, 0.08)",
  },
  {
    icon: Users,
    title: "Competitor Intelligence",
    description:
      "See what your competitors are doing, where the gaps are, and how to differentiate your content.",
    color: "#16B1FF",
    bg: "rgba(22, 177, 255, 0.08)",
  },
  {
    icon: Sparkles,
    title: "AI Content Writer",
    description:
      "Generate posts that align with your strategy. Not generic AI slop — content informed by your positioning.",
    color: "#56CA00",
    bg: "rgba(86, 202, 0, 0.08)",
  },
  {
    icon: Eye,
    title: "Visual Content Engine",
    description:
      "Create LinkedIn banners, post images, carousels, and short-form videos — all branded to your strategy.",
    color: "#FFB400",
    bg: "rgba(255, 180, 0, 0.08)",
  },
  {
    icon: CalendarDays,
    title: "Content Calendar",
    description:
      "Plan, schedule, and auto-publish your posts with a strategy-aligned content calendar.",
    color: "#FF4C51",
    bg: "rgba(255, 76, 81, 0.08)",
  },
  {
    icon: TrendingUp,
    title: "Growth Tracking",
    description:
      "Track what's working, monitor follower growth, and get actionable engagement recommendations.",
    color: "#8C57FF",
    bg: "rgba(140, 87, 255, 0.08)",
  },
];

const steps = [
  {
    step: "01",
    title: "Connect",
    description: "Enter your LinkedIn details and add competitor names",
  },
  {
    step: "02",
    title: "Strategize",
    description: "AI analyzes positioning and creates a content plan",
  },
  {
    step: "03",
    title: "Create",
    description: "Generate strategy-aligned posts with visuals",
  },
  {
    step: "04",
    title: "Grow",
    description: "Schedule, publish, and track your growth",
  },
];

const benefits = [
  "Multi-model AI pipeline (Claude, DeepSeek, Llama)",
  "Automatic image, video & carousel generation",
  "Cross-platform competitor research",
  "Writer-Scorer feedback loop for quality",
  "One-click LinkedIn publishing",
  "Content repurposing to Twitter, Instagram & newsletters",
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md" style={{ borderColor: "rgba(58, 53, 65, 0.08)" }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "#8C57FF" }}>
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight" style={{ color: "#3A3541" }}>ContentEngine</span>
          </div>
          <div className="flex items-center gap-2">
            <ButtonLink
              href="/tools"
              variant="ghost"
              size="sm"
              className="font-medium"
              style={{ color: "#3A3541AD" }}
            >
              Free Tools
            </ButtonLink>
            <ButtonLink
              href="/login"
              variant="ghost"
              size="sm"
              className="font-medium"
              style={{ color: "#3A3541AD" }}
            >
              Sign in
            </ButtonLink>
            <ButtonLink
              href="/signup"
              size="sm"
              className="rounded-lg text-white font-medium shadow-lg"
              style={{ background: "#8C57FF", boxShadow: "0 2px 6px rgba(140, 87, 255, 0.4)" }}
            >
              Get Started
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-28 sm:py-36" style={{ background: "#F4F5FA" }}>
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(140, 87, 255, 0.08) 0%, transparent 70%)",
          }}
        />

        <div className="mx-auto max-w-3xl text-center">
          <div
            className="mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium"
            style={{
              background: "rgba(140, 87, 255, 0.08)",
              color: "#8C57FF",
              border: "1px solid rgba(140, 87, 255, 0.15)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Strategy-first content platform
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]" style={{ color: "#3A3541" }}>
            Stop posting blindly.
            <br />
            <span style={{ color: "#8C57FF" }}>Start positioning.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed" style={{ color: "#3A3541AD" }}>
            Most LinkedIn tools help you post more. We help you post{" "}
            <em className="not-italic font-medium" style={{ color: "#3A3541DE" }}>right</em>. Analyze your profile,
            outsmart competitors, and create content that builds your authority.
          </p>
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <ButtonLink
              href="/signup"
              size="lg"
              className="h-12 rounded-lg px-8 text-base font-medium text-white shadow-xl transition-shadow hover:shadow-purple-500/30"
              style={{ background: "#8C57FF", boxShadow: "0 4px 14px rgba(140, 87, 255, 0.4)" }}
            >
              Start Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="/tools"
              variant="outline"
              size="lg"
              className="h-12 rounded-lg px-8 text-base font-medium"
              style={{ borderColor: "rgba(58, 53, 65, 0.15)", color: "#3A3541AD" }}
            >
              Try Free Tools
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white px-6 py-20" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.06)" }}>
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "#8C57FF" }}>
            How it works
          </p>
          <h2 className="mb-14 text-center text-2xl font-bold sm:text-3xl" style={{ color: "#3A3541" }}>
            From zero to authority in 4 steps
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="absolute top-6 left-[60%] hidden w-[calc(100%-20%)] lg:block" style={{ borderTop: "2px dashed rgba(140, 87, 255, 0.15)" }} />
                )}
                <div
                  className="relative z-10 mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ background: "#8C57FF", boxShadow: "0 2px 8px rgba(140, 87, 255, 0.35)" }}
                >
                  {s.step}
                </div>
                <h3 className="mb-1.5 text-base font-semibold" style={{ color: "#3A3541DE" }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#3A3541AD" }}>
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20" style={{ background: "#F4F5FA", borderTop: "1px solid rgba(58, 53, 65, 0.06)" }}>
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "#8C57FF" }}>
            Features
          </p>
          <h2 className="mb-4 text-center text-2xl font-bold sm:text-3xl" style={{ color: "#3A3541" }}>
            Everything you need to grow on LinkedIn
          </h2>
          <p className="mx-auto mb-14 max-w-xl text-center" style={{ color: "#3A3541AD" }}>
            Not just another scheduler. A complete strategy-to-execution platform.
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl bg-white p-6 transition-shadow hover:shadow-lg"
                style={{
                  border: "1px solid rgba(58, 53, 65, 0.08)",
                  boxShadow: "0 2px 9px 0 rgba(58, 53, 65, 0.04)",
                }}
              >
                <div
                  className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ background: feature.bg }}
                >
                  <feature.icon className="h-5 w-5" style={{ color: feature.color }} />
                </div>
                <h3 className="mb-2 text-base font-semibold" style={{ color: "#3A3541DE" }}>{feature.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#3A3541AD" }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-white px-6 py-20" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.06)" }}>
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "#8C57FF" }}>
                Why ContentEngine
              </p>
              <h2 className="text-2xl font-bold sm:text-3xl mb-4" style={{ color: "#3A3541" }}>
                AI that understands LinkedIn strategy
              </h2>
              <p className="leading-relaxed" style={{ color: "#3A3541AD" }}>
                We don&apos;t just generate generic text. Our multi-model agentic pipeline researches
                your competitors, builds your positioning, and creates content with a built-in quality
                feedback loop.
              </p>
            </div>
            <div
              className="rounded-xl bg-white p-6"
              style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px 0 rgba(58, 53, 65, 0.04)" }}
            >
              <ul className="space-y-4">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <div
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{ background: "rgba(86, 202, 0, 0.1)" }}
                    >
                      <Check className="h-3 w-3" style={{ color: "#56CA00" }} />
                    </div>
                    <span className="text-sm" style={{ color: "#3A3541DE" }}>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20" style={{ background: "#F4F5FA", borderTop: "1px solid rgba(58, 53, 65, 0.06)" }}>
        <div className="mx-auto max-w-2xl text-center">
          <div
            className="rounded-2xl bg-white p-12"
            style={{
              boxShadow: "0 4px 18px 0 rgba(58, 53, 65, 0.06)",
              border: "1px solid rgba(58, 53, 65, 0.08)",
            }}
          >
            <h2 className="text-2xl font-bold sm:text-3xl" style={{ color: "#3A3541" }}>
              Ready to build your LinkedIn strategy?
            </h2>
            <p className="mt-3" style={{ color: "#3A3541AD" }}>
              Join for free. No credit card required.
            </p>
            <ButtonLink
              href="/signup"
              size="lg"
              className="mt-8 h-12 rounded-lg px-10 text-base font-medium text-white shadow-xl"
              style={{ background: "#8C57FF", boxShadow: "0 4px 14px rgba(140, 87, 255, 0.4)" }}
            >
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white px-6 py-8" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.08)" }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between text-sm" style={{ color: "#3A3541AD" }}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md" style={{ background: "#8C57FF" }}>
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span style={{ color: "#3A3541DE" }}>ContentEngine</span>
          </div>
          <div className="flex gap-6">
            <Link href="/tools" className="transition-colors" style={{ color: "#3A3541AD" }}>
              Free Tools
            </Link>
            <Link href="/login" className="transition-colors" style={{ color: "#3A3541AD" }}>
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
