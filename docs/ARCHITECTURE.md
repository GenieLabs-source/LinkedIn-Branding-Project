# ContentEngine — Product & AI Architecture

## Product Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│  Next.js 15 (App Router, Server Components)          │
│                                                       │
│  Pages:                                               │
│  ├── / (landing)                                     │
│  ├── /login, /signup (auth)                          │
│  ├── /strategy (strategy dashboard)                  │
│  ├── /strategy/onboarding (3-step onboarding)        │
│  ├── /calendar (content calendar, week/month view)   │
│  ├── /content (post library)                         │
│  ├── /content/editor (LinkedIn editor + preview)     │
│  ├── /create (visual creation: image/banner/carousel)│
│  ├── /growth (account growth dashboard) — planned    │
│  ├── /analytics (engagement analytics)               │
│  ├── /library (saved content)                        │
│  ├── /tools/* (7 free SEO tools)                     │
│  ├── /settings (profile, LinkedIn connect, billing)  │
│  └── /settings/pricing (4-tier pricing page)         │
│                                                       │
│  Components:                                          │
│  ├── dashboard-shell.tsx (sidebar layout)             │
│  ├── post-preview.tsx (LinkedIn-style preview)        │
│  ├── strategy/* (radar chart, profile card, etc.)     │
│  ├── editor/* (LinkedIn editor, Unicode formatter)    │
│  └── ui/* (shadcn/ui component library)              │
└───────────────────────┬─────────────────────────────┘
                        │
                    API Routes
                        │
┌───────────────────────┴─────────────────────────────┐
│                   BACKEND (API Routes)               │
│                                                       │
│  Agentic System:                                     │
│  ├── /api/agents/run-pipeline     (full pipeline)    │
│  ├── /api/agents/generate-post    (single post)      │
│  └── /api/agents/generate-visual  (standalone visual)│
│                                                       │
│  Strategy:                                            │
│  ├── /api/strategy/analyze-profile                   │
│  └── /api/strategy/suggest-competitors               │
│                                                       │
│  Content:                                             │
│  ├── /api/content/generate-post                      │
│  ├── /api/content/score-post                         │
│  ├── /api/content/generate-hooks                     │
│  └── /api/content/generate-headlines                 │
│                                                       │
│  LinkedIn:                                            │
│  ├── /api/linkedin           (OAuth initiate)        │
│  ├── /api/linkedin/callback  (OAuth redirect)        │
│  └── /api/linkedin/publish   (auto-publish)          │
└───────────────────────┬─────────────────────────────┘
                        │
┌───────────────────────┴─────────────────────────────┐
│               EXTERNAL SERVICES                      │
│                                                       │
│  Supabase ─── Auth, PostgreSQL, Row Level Security   │
│  OpenRouter ─ Multi-model AI routing                 │
│  Tavily ──── Web search API (competitor research)    │
│  fal.ai ──── Image/video generation                  │
│  LinkedIn ── OAuth + UGC Post API                    │
└─────────────────────────────────────────────────────┘
```

---

## AI Architecture — Agentic Pipeline

```
                    ┌──────────────────┐
                    │   User triggers  │
                    │   pipeline via   │
                    │   onboarding or  │
                    │   calendar       │
                    └────────┬─────────┘
                             │
              ┌──────────────▼──────────────┐
              │  LAYER 1: Competition       │
              │  Research Agent             │
              │                              │
              │  • Tavily web search         │
              │  • 5 queries per competitor  │
              │  • Cross-platform: LinkedIn, │
              │    Twitter, Instagram,       │
              │    TikTok, YouTube, Reddit   │
              │  • Model: Llama 4 Maverick   │
              └──────────────┬──────────────┘
                             │
              ┌──────────────▼──────────────┐
              │  LAYER 2: Strategy Agent    │
              │  (5 sequential phases)       │
              │                              │
              │  Phase 1: Voice Profile      │
              │  Phase 2: Positioning Doc    │
              │  Phase 3: Research Pack      │
              │  Phase 4: Validate Buckets   │
              │  Phase 5: Content Calendar   │
              │                              │
              │  Model: Claude Sonnet 4      │
              └──────────────┬──────────────┘
                             │
                    ┌────────▼────────┐
                    │  For each post  │
                    │  in calendar:   │
                    └────────┬────────┘
                             │
              ┌──────────────▼──────────────┐
              │  LAYER 3: Writer ↔ Scorer   │
              │  Feedback Loop              │
              │                              │
              │  Writer (Claude Sonnet 4)    │
              │    ↓ draft                   │
              │  Scorer (DeepSeek V3)        │
              │    ↓ score + feedback        │
              │  Writer rewrites if < 7      │
              │    (max 3 rounds)            │
              │                              │
              │  Output per format:          │
              │  • text → hook + body        │
              │  • image → body + img prompt │
              │  • carousel → 5-7 slides     │
              │  • reel → script + visual    │
              │  • article → long-form       │
              │  • poll → question + options  │
              └──────────────┬──────────────┘
                             │
              ┌──────────────▼──────────────┐
              │  LAYER 4a: Visual Agent     │
              │  (for image/carousel/reel)   │
              │                              │
              │  Image → Flux 2 Schnell      │
              │  Banner → Seedream 3.0       │
              │  Carousel → cover image      │
              │  Reel → thumbnail + Wan 2.1  │
              │                              │
              │  Queue-based: submit → poll  │
              └──────────────┬──────────────┘
                             │
              ┌──────────────▼──────────────┐
              │  LAYER 4b: Repurpose Agent  │
              │                              │
              │  LinkedIn → Twitter thread   │
              │  LinkedIn → Instagram caption│
              │  LinkedIn → Newsletter       │
              │                              │
              │  Model: DeepSeek V3          │
              └─────────────────────────────┘
```

---

## Model Routing (via OpenRouter)

| Task | Model | Temperature | Why |
|------|-------|-------------|-----|
| Strategy / Writing / Voice Profiling | Claude Sonnet 4 | 0.3–0.8 | Best reasoning + nuance |
| Scoring / Summarization / Extraction | DeepSeek V3 | 0.1–0.6 | Fast, cheap, structured output |
| Research / Competitor Analysis | Llama 4 Maverick | 0.3–0.4 | Large context, cost-effective |

## Visual Generation (via fal.ai)

| Asset | Model | Resolution | Cost |
|-------|-------|-----------|------|
| Post image | Flux 2 Schnell | 1344×768 / 1024×1024 | ~$0.003 |
| Banner | Seedream 3.0 | 1584×396 | ~$0.003 |
| Carousel cover | Flux 2 Schnell | 1024×1024 | ~$0.003 |
| Reel video | Wan 2.1 (i2v) | 720p, 81 frames | ~$0.08 |
| Text-to-video | Wan 2.1 (t2v) | 720p, 81 frames | ~$0.08 |

---

## Database Schema (Supabase PostgreSQL)

### Core Tables
- `profiles` — user data, voice profile, posting schedule, LinkedIn tokens
- `posts` — generated content, scores, visuals, carousel data
- `competitors` — competitor names, analysis, format performance
- `content_calendar` — scheduled entries with briefs and status
- `research_packs` — Tavily search results per pipeline run
- `agent_runs` — audit trail of all agent executions
- `viral_posts` — reference library of viral content
- `assets` — visual assets linked to posts

### Growth Tables (migration-growth.sql)
- `growth_snapshots` — periodic follower/engagement metrics
- `engagement_tasks` — daily actionable items
- `milestones` — goal roadmap with progress tracking

### Security
- Row Level Security (RLS) on all tables
- Users can only CRUD their own data
- `auth.uid() = user_id` policy on every table

---

## Cost Per Operation

| Operation | Estimated Cost |
|-----------|---------------|
| Full pipeline (5 posts) | ~$1.17 |
| Single post generation | ~$0.11 |
| Post image (Flux 2) | ~$0.003 |
| Short video (Wan 2.1) | ~$0.08 |
| Competitor research (5 searches) | ~$0.05 |
| Tavily search (per query) | ~$0.01 |

## Pricing Tiers

| Plan | Price | Posts/mo | Strategies | Margin |
|------|-------|---------|-----------|--------|
| Free | $0 | 5 | 1 | — |
| Creator | $29/mo | 30 | 4 | ~88% |
| Pro | $79/mo | 100 | Unlimited | ~86% |
| Scale | $199/mo | 300 | Unlimited | ~77% |
