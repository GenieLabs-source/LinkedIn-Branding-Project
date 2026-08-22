import { createClient } from "@/lib/supabase/server";
import { LibraryClient } from "@/components/library/library-client";
import type { ViralPost } from "@/types";

const SEED_POSTS: ViralPost[] = [
  {
    id: "seed-1",
    author_name: "Sarah Chen",
    author_headline: "VP of Marketing @ TechCo",
    author_avatar_url: null,
    content: "I got fired on a Friday.\n\nBy Monday, I had 3 job offers.\n\nHere's what most people don't understand about career resilience:\n\nYour network isn't your safety net.\nYour reputation is.\n\nFor 5 years, I did something no one asked me to:\n- I shared every win publicly\n- I documented every lesson learned\n- I helped 100+ people with no expectation of return\n\nWhen the layoff hit, I didn't need to job hunt.\nThe jobs found me.\n\nStop hoarding knowledge. Start sharing it.\nYour content IS your resume.",
    post_url: null,
    likes: 12400,
    comments: 890,
    reposts: 2100,
    topic: "career",
    post_format: "story",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-2",
    author_name: "Marcus Rivera",
    author_headline: "Founder @ GrowthLabs | B2B SaaS",
    author_avatar_url: null,
    content: "We spent $0 on paid ads last quarter.\n\nRevenue grew 47%.\n\nThe strategy nobody talks about:\n\n1. We turned our best customers into content creators\n2. We built a community of 2,000 practitioners\n3. We replaced webinars with async workshops\n4. We stopped chasing leads and started attracting them\n\nThe companies winning in 2026 aren't outspending their competition.\n\nThey're out-teaching them.\n\nWhat's your #1 organic growth channel right now?",
    post_url: null,
    likes: 8900,
    comments: 1200,
    reposts: 1800,
    topic: "marketing",
    post_format: "listicle",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-3",
    author_name: "Dr. Anika Patel",
    author_headline: "AI Researcher | Stanford PhD",
    author_avatar_url: null,
    content: "Unpopular opinion:\n\nMost companies don't need an AI strategy.\n\nThey need a data strategy.\n\nI've consulted for 30+ enterprises this year.\n\nThe pattern is always the same:\n\n- They want GPT-powered everything\n- But their data lives in 47 different spreadsheets\n- No one owns data quality\n- There's no feedback loop\n\nAI doesn't fix broken processes.\nIt amplifies them.\n\nGet your data house in order first.\nThen the AI part becomes almost trivial.",
    post_url: null,
    likes: 15200,
    comments: 2300,
    reposts: 3400,
    topic: "ai",
    post_format: "opinion",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-4",
    author_name: "James Liu",
    author_headline: "CEO @ Series B Startup",
    author_avatar_url: null,
    content: "I interviewed 200 candidates last year.\n\nThe ones I hired all did ONE thing differently:\n\nThey asked better questions than I did.\n\nHere are the 5 questions that made me say 'we need to hire this person':\n\n1. 'What's the biggest bet the company is making right now, and what happens if it doesn't work?'\n\n2. 'If I crush this role in 6 months, what does that actually look like in numbers?'\n\n3. 'What did the last person in this role struggle with?'\n\n4. 'What's something the team believes that you think might be wrong?'\n\n5. 'Can I talk to someone who recently left the company?'\n\nThe best candidates don't try to impress.\nThey try to understand.",
    post_url: null,
    likes: 22100,
    comments: 1800,
    reposts: 4200,
    topic: "leadership",
    post_format: "listicle",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-5",
    author_name: "Priya Sharma",
    author_headline: "Content Strategist | Helped 500+ founders grow on LinkedIn",
    author_avatar_url: null,
    content: "Stop writing LinkedIn posts.\n\nStart writing LinkedIn systems.\n\nHere's the framework I use with every client:\n\nMonday: Share a contrarian opinion\nTuesday: Tell a personal story\nWednesday: Teach a framework\nThursday: Curate and comment\nFriday: Celebrate someone else\n\nConsistency beats creativity.\nSystems beat motivation.\n\nI've seen founders go from 0 to 10K followers using nothing but this 5-day rotation.\n\nWant the full playbook? Comment 'system' below.",
    post_url: null,
    likes: 9800,
    comments: 3400,
    reposts: 1600,
    topic: "content",
    post_format: "framework",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-6",
    author_name: "Daniel Park",
    author_headline: "Sales Leader | $50M ARR",
    author_avatar_url: null,
    content: "Cold emails are dead.\n\nJust kidding. Yours are.\n\nI analyzed 10,000 cold emails our team sent last quarter.\n\nThe ones that got replies had 3 things in common:\n\n1. They were under 50 words\n2. They referenced something specific (a post, a podcast, a hire)\n3. They asked for advice, not a meeting\n\nThe worst performing emails all started with:\n'I hope this finds you well'\n\nIt doesn't. Delete that line forever.\n\nWhat's your best-performing cold outreach channel?",
    post_url: null,
    likes: 11300,
    comments: 950,
    reposts: 2800,
    topic: "sales",
    post_format: "story",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-7",
    author_name: "Rachel Kim",
    author_headline: "Product Manager @ FAANG",
    author_avatar_url: null,
    content: "My manager gave me feedback that changed my career:\n\n'You're building what users ask for.\nStop.\nBuild what they need.'\n\nThe difference:\n\nAsked for: 'Add a dark mode toggle'\nNeeded: Reduce eye strain during evening use\n\nAsked for: 'Make the dashboard faster'\nNeeded: Surface the 3 metrics that actually matter\n\nAsked for: 'Add more filters'\nNeeded: Better default sorting\n\nGreat PMs don't take feature requests.\nThey translate pain into solutions.\n\nThe user is always right about the problem.\nRarely right about the solution.",
    post_url: null,
    likes: 18700,
    comments: 1400,
    reposts: 3100,
    topic: "product",
    post_format: "story",
    scraped_at: new Date().toISOString(),
  },
  {
    id: "seed-8",
    author_name: "Alex Novak",
    author_headline: "Bootstrapped to $5M ARR",
    author_avatar_url: null,
    content: "I bootstrapped my startup to $5M ARR.\n\nHere's what I'd do differently:\n\n1. Hire a VA on month 1, not month 12\n2. Charge 3x more from day 1\n3. Say no to 90% of feature requests\n4. Build an audience before building a product\n5. Stop reading startup advice on LinkedIn\n\n(Yes, including this post.)\n\nThe biggest lesson: speed of execution matters more than perfection.\n\nShip fast, listen faster, iterate fastest.\n\nWhat would you do differently in your startup journey?",
    post_url: null,
    likes: 14500,
    comments: 2100,
    reposts: 2900,
    topic: "startup",
    post_format: "listicle",
    scraped_at: new Date().toISOString(),
  },
];

export default async function LibraryPage() {
  const supabase = await createClient();

  const { data: dbPosts } = await supabase
    .from("viral_posts")
    .select("*")
    .order("likes", { ascending: false })
    .limit(100);

  const allPosts: ViralPost[] = [
    ...(dbPosts || []),
    ...SEED_POSTS.filter(
      (seed) => !(dbPosts || []).some((db) => db.content === seed.content)
    ),
  ];

  return <LibraryClient posts={allPosts} />;
}
