import Link from "next/link";
import {
  Type,
  Hash,
  Lightbulb,
  Sparkles,
  BarChart3,
  PenLine,
} from "lucide-react";

const tools = [
  {
    name: "Post Generator",
    description: "Write high-quality posts with AI like a top LinkedIn creator",
    href: "/tools/post-generator",
    icon: PenLine,
    color: "#8C57FF",
    bgColor: "rgba(140, 87, 255, 0.08)",
    free: true,
  },
  {
    name: "Text Formatter",
    description: "Convert text to LinkedIn-compatible bold, italic, and special characters",
    href: "/tools/text-formatter",
    icon: Type,
    color: "#16B1FF",
    bgColor: "rgba(22, 177, 255, 0.08)",
    free: true,
  },
  {
    name: "Headline Generator",
    description: "Generate an engaging LinkedIn headline for free using AI",
    href: "/tools/headline-generator",
    icon: Sparkles,
    color: "#FF9F43",
    bgColor: "rgba(255, 159, 67, 0.08)",
    free: true,
  },
  {
    name: "Hook Generator",
    description: "Create engaging hooks for your LinkedIn posts with AI",
    href: "/tools/hook-generator",
    icon: Lightbulb,
    color: "#56CA00",
    bgColor: "rgba(86, 202, 0, 0.08)",
    free: true,
  },
  {
    name: "Hashtag Finder",
    description: "Find the best hashtags for your LinkedIn posts and increase your reach",
    href: "/tools/hashtag-finder",
    icon: Hash,
    color: "#FF4C51",
    bgColor: "rgba(255, 76, 81, 0.08)",
    free: true,
  },
  {
    name: "Post Scorer",
    description: "Get an AI-powered score and feedback on your LinkedIn post",
    href: "/tools/post-scorer",
    icon: BarChart3,
    color: "#16B1FF",
    bgColor: "rgba(22, 177, 255, 0.08)",
    free: false,
  },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen" style={{ background: "#F4F5FA" }}>
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="mb-12 text-center">
          <h1
            className="text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "#3A3541DE" }}
          >
            Free LinkedIn Tools
          </h1>
          <p className="mt-3 text-lg" style={{ color: "#3A3541AD" }}>
            Optimize your LinkedIn presence with these free tools
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href}>
              <div
                className="h-full rounded-xl bg-white p-6 transition-all hover:-translate-y-0.5"
                style={{
                  border: "1px solid rgba(58, 53, 65, 0.08)",
                  boxShadow: "0 2px 10px rgba(58, 53, 65, 0.04)",
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-lg"
                    style={{ background: tool.bgColor }}
                  >
                    <tool.icon className="h-5 w-5" style={{ color: tool.color }} />
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      background: tool.free ? "rgba(86, 202, 0, 0.08)" : "rgba(140, 87, 255, 0.08)",
                      color: tool.free ? "#56CA00" : "#8C57FF",
                    }}
                  >
                    {tool.free ? "Free" : "Sign up"}
                  </span>
                </div>
                <h3 className="text-base font-semibold mb-1" style={{ color: "#3A3541DE" }}>
                  {tool.name}
                </h3>
                <p className="text-sm" style={{ color: "#3A3541AD" }}>
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-12 text-center">
          <p className="text-sm" style={{ color: "#3A3541AD" }}>
            Want the full platform?{" "}
            <Link
              href="/signup"
              className="font-medium hover:underline"
              style={{ color: "#8C57FF" }}
            >
              Sign up free
            </Link>{" "}
            to access strategy, AI writing, and visual content tools.
          </p>
        </div>
      </div>
    </div>
  );
}
