"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Search, Heart, MessageCircle, Repeat2, Copy, BookOpen } from "lucide-react";

interface ViralPost {
  id: string;
  authorName: string;
  authorHeadline: string;
  content: string;
  likes: number;
  comments: number;
  reposts: number;
  niche: string;
  postType: string;
  hookType: string;
}

const SAMPLE_POSTS: ViralPost[] = [
  {
    id: "1",
    authorName: "Sarah Chen",
    authorHeadline: "VP of Marketing @ TechCo",
    content: "I got fired on a Friday.\n\nBy Monday, I had 3 job offers.\n\nHere's what most people don't understand about career resilience:\n\nYour network isn't your safety net.\nYour reputation is.\n\nFor 5 years, I did something no one asked me to:\n- I shared every win publicly\n- I documented every lesson learned\n- I helped 100+ people with no expectation of return\n\nWhen the layoff hit, I didn't need to job hunt.\nThe jobs found me.\n\nStop hoarding knowledge. Start sharing it.\nYour content IS your resume.",
    likes: 12400,
    comments: 890,
    reposts: 2100,
    niche: "career",
    postType: "story",
    hookType: "pattern-interrupt",
  },
  {
    id: "2",
    authorName: "Marcus Rivera",
    authorHeadline: "Founder @ GrowthLabs | B2B SaaS",
    content: "We spent $0 on paid ads last quarter.\n\nRevenue grew 47%.\n\nThe strategy nobody talks about:\n\n1. We turned our best customers into content creators\n2. We built a community of 2,000 practitioners\n3. We replaced webinars with async workshops\n4. We stopped chasing leads and started attracting them\n\nThe companies winning in 2026 aren't outspending their competition.\n\nThey're out-teaching them.\n\nWhat's your #1 organic growth channel right now?",
    likes: 8900,
    comments: 1200,
    reposts: 1800,
    niche: "marketing",
    postType: "listicle",
    hookType: "data-driven",
  },
  {
    id: "3",
    authorName: "Dr. Anika Patel",
    authorHeadline: "AI Researcher | Stanford PhD",
    content: "Unpopular opinion:\n\nMost companies don't need an AI strategy.\n\nThey need a data strategy.\n\nI've consulted for 30+ enterprises this year.\n\nThe pattern is always the same:\n\n- They want GPT-powered everything\n- But their data lives in 47 different spreadsheets\n- No one owns data quality\n- There's no feedback loop\n\nAI doesn't fix broken processes.\nIt amplifies them.\n\nGet your data house in order first.\nThen the AI part becomes almost trivial.",
    likes: 15200,
    comments: 2300,
    reposts: 3400,
    niche: "ai",
    postType: "opinion",
    hookType: "contrarian",
  },
  {
    id: "4",
    authorName: "James Liu",
    authorHeadline: "CEO @ Series B Startup",
    content: "I interviewed 200 candidates last year.\n\nThe ones I hired all did ONE thing differently:\n\nThey asked better questions than I did.\n\nHere are the 5 questions that made me say 'we need to hire this person':\n\n1. 'What's the biggest bet the company is making right now, and what happens if it doesn't work?'\n\n2. 'If I crush this role in 6 months, what does that actually look like in numbers?'\n\n3. 'What did the last person in this role struggle with?'\n\n4. 'What's something the team believes that you think might be wrong?'\n\n5. 'Can I talk to someone who recently left the company?'\n\nThe best candidates don't try to impress.\nThey try to understand.",
    likes: 22100,
    comments: 1800,
    reposts: 4200,
    niche: "leadership",
    postType: "listicle",
    hookType: "data-driven",
  },
  {
    id: "5",
    authorName: "Priya Sharma",
    authorHeadline: "Content Strategist | Helped 500+ founders grow on LinkedIn",
    content: "Stop writing LinkedIn posts.\n\nStart writing LinkedIn systems.\n\nHere's the framework I use with every client:\n\nMonday: Share a contrarian opinion\nTuesday: Tell a personal story\nWednesday: Teach a framework\nThursday: Curate and comment\nFriday: Celebrate someone else\n\nConsistency beats creativity.\nSystems beat motivation.\n\nI've seen founders go from 0 to 10K followers using nothing but this 5-day rotation.\n\nWant the full playbook? Comment 'system' below.",
    likes: 9800,
    comments: 3400,
    reposts: 1600,
    niche: "content",
    postType: "framework",
    hookType: "direct",
  },
  {
    id: "6",
    authorName: "Daniel Park",
    authorHeadline: "Sales Leader | $50M ARR",
    content: "Cold emails are dead.\n\nJust kidding. Yours are.\n\nI analyzed 10,000 cold emails our team sent last quarter.\n\nThe ones that got replies had 3 things in common:\n\n1. They were under 50 words\n2. They referenced something specific (a post, a podcast, a hire)\n3. They asked for advice, not a meeting\n\nThe worst performing emails all started with:\n'I hope this finds you well'\n\nIt doesn't. Delete that line forever.\n\nWhat's your best-performing cold outreach channel?",
    likes: 11300,
    comments: 950,
    reposts: 2800,
    niche: "sales",
    postType: "story",
    hookType: "pattern-interrupt",
  },
  {
    id: "7",
    authorName: "Rachel Kim",
    authorHeadline: "Product Manager @ FAANG",
    content: "My manager gave me feedback that changed my career:\n\n'You're building what users ask for.\nStop.\nBuild what they need.'\n\nThe difference:\n\nAsked for: 'Add a dark mode toggle'\nNeeded: Reduce eye strain during evening use\n\nAsked for: 'Make the dashboard faster'\nNeeded: Surface the 3 metrics that actually matter\n\nAsked for: 'Add more filters'\nNeeded: Better default sorting\n\nGreat PMs don't take feature requests.\nThey translate pain into solutions.\n\nThe user is always right about the problem.\nRarely right about the solution.",
    likes: 18700,
    comments: 1400,
    reposts: 3100,
    niche: "product",
    postType: "story",
    hookType: "story-based",
  },
  {
    id: "8",
    authorName: "Alex Novak",
    authorHeadline: "Bootstrapped to $5M ARR",
    content: "I bootstrapped my startup to $5M ARR.\n\nHere's what I'd do differently:\n\n1. Hire a VA on month 1, not month 12\n2. Charge 3x more from day 1\n3. Say no to 90% of feature requests\n4. Build an audience before building a product\n5. Stop reading startup advice on LinkedIn\n\n(Yes, including this post.)\n\nThe biggest lesson: speed of execution matters more than perfection.\n\nShip fast, listen faster, iterate fastest.\n\nWhat would you do differently in your startup journey?",
    likes: 14500,
    comments: 2100,
    reposts: 2900,
    niche: "startup",
    postType: "listicle",
    hookType: "data-driven",
  },
];

const NICHES = ["all", "career", "marketing", "ai", "leadership", "content", "sales", "product", "startup"];
const POST_TYPES = ["all", "story", "listicle", "opinion", "framework"];
const SORT_OPTIONS = [
  { value: "likes", label: "Most Liked" },
  { value: "comments", label: "Most Commented" },
  { value: "reposts", label: "Most Reposted" },
];

function formatNum(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("all");
  const [postType, setPostType] = useState("all");
  const [sortBy, setSortBy] = useState("likes");

  const filtered = useMemo(() => {
    let posts = [...SAMPLE_POSTS];

    if (search.trim()) {
      const q = search.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q)
      );
    }

    if (niche !== "all") {
      posts = posts.filter((p) => p.niche === niche);
    }

    if (postType !== "all") {
      posts = posts.filter((p) => p.postType === postType);
    }

    posts.sort((a, b) => {
      const key = sortBy as keyof Pick<ViralPost, "likes" | "comments" | "reposts">;
      return b[key] - a[key];
    });

    return posts;
  }, [search, niche, postType, sortBy]);

  function copyPost(content: string) {
    navigator.clipboard.writeText(content);
    toast.success("Post copied to clipboard!");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Viral Library</h1>
        <p className="text-sm text-muted-foreground">
          Browse high-performing LinkedIn posts for inspiration and frameworks
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={niche} onValueChange={(v) => v && setNiche(v)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Niche" />
          </SelectTrigger>
          <SelectContent>
            {NICHES.map((n) => (
              <SelectItem key={n} value={n}>
                {n === "all" ? "All Niches" : n.charAt(0).toUpperCase() + n.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={postType} onValueChange={(v) => v && setPostType(v)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {POST_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t === "all" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => v && setSortBy(v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} post{filtered.length !== 1 ? "s" : ""} found
      </p>

      <div className="space-y-4">
        {filtered.map((post) => (
          <Card key={post.id}>
            <CardContent className="py-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="font-semibold text-sm">{post.authorName}</p>
                  <p className="text-xs text-muted-foreground">
                    {post.authorHeadline}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Badge variant="secondary" className="text-xs">
                    {post.niche}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {post.postType}
                  </Badge>
                </div>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed mb-4">
                {post.content}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" />
                    {formatNum(post.likes)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {formatNum(post.comments)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Repeat2 className="h-3.5 w-3.5" />
                    {formatNum(post.reposts)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyPost(post.content)}
                >
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
