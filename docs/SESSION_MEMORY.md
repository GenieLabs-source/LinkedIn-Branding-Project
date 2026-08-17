# ContentEngine — Session Memory & Logs

## Project Overview
- **Product**: ContentEngine — Strategy-first LinkedIn growth SaaS
- **Owner**: Prajesh Meshram (GenieLabs)
- **Stack**: Next.js 15 + Supabase + OpenRouter (multi-model) + fal.ai + Tavily
- **Sprint**: 48-hour MVP build
- **Start Date**: August 2026

---

## Session 1 — Foundation (Aug 15-16, 2026)

### What was built:
1. Full Supabase schema (profiles, posts, competitors, assets, viral_posts)
2. Auth flow (login, signup, Google OAuth, callback)
3. Dashboard shell with sidebar navigation
4. Strategy dashboard with radar chart and profile card
5. Content editor with LinkedIn preview and Unicode formatting
6. Free tools suite (7 tools: hook generator, headline generator, hashtag finder, post scorer, character counter, text formatter, post preview)
7. Content library page
8. Analytics placeholder page
9. Create page with banner/image/carousel sub-pages

### Key Decisions:
- Dark theme, enterprise-grade design
- Supabase for auth + database + storage
- Direct Claude API for initial AI features
- Free tools as SEO landing pages

---

## Session 2 — Agentic System (Aug 16, 2026)

### What was built:
1. **Multi-model router** (`src/lib/ai/router.ts`) via OpenRouter
   - Claude Sonnet 4 → strategy, writing, voice profiling
   - DeepSeek V3 → scoring, repurpose, summarization, structured extraction
   - Llama 4 Maverick → research, competitor analysis
2. **Competition Research Agent** — Tavily web search across all platforms
3. **Strategy Agent** — 5-phase: voice profile → positioning → research → buckets → calendar
4. **Writer Agent** — format-aware drafts (text, image, carousel, reel, article, poll)
5. **Scorer Agent** — 6-criteria scoring with rewrite instructions
6. **Writer↔Scorer feedback loop** — max 3 rounds, threshold ≥7
7. **Visual Agent** — fal.ai integration (Flux 2 Schnell, Seedream 3.0, Wan 2.1)
8. **Repurpose Agent** — LinkedIn → Twitter thread, Instagram caption, newsletter
9. **Orchestrator** — full pipeline: research → strategy → write/score → visual → repurpose
10. **Content Calendar Dashboard** — week/month view, schedule settings, generate pipeline
11. **LinkedIn OAuth** — connect, auto-publish, token management
12. **Pricing page** — 4 tiers based on actual API costs
13. **Proxycurl removal** — legal risk, replaced with Tavily web search
14. **Multi-platform competitor research** — LinkedIn, Twitter, Instagram, TikTok, YouTube, Reddit

### Ongoing work:
- Post preview component (LinkedIn-style finished products)
- Calendar update to show finished posts with visuals
- Growth dashboard (goal roadmap, post traction, engagement tasks)

---

## Environment & API Keys

| Service | Env Var | Status |
|---------|---------|--------|
| Supabase | `NEXT_PUBLIC_SUPABASE_URL` | Configured |
| Supabase | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Configured |
| Supabase | `SUPABASE_SERVICE_ROLE_KEY` | Configured |
| OpenRouter | `OPENROUTER_API_KEY` | Configured |
| Tavily | `TAVILY_API_KEY` | Configured (verified working) |
| fal.ai | `FAL_KEY` | Configured |
| LinkedIn OAuth | `LINKEDIN_CLIENT_ID` | Placeholder — needs real app |
| LinkedIn OAuth | `LINKEDIN_CLIENT_SECRET` | Placeholder — needs real app |

## Database Migrations

| Migration | File | Status |
|-----------|------|--------|
| Initial schema | `supabase/schema.sql` | Run |
| Agentic system | `supabase/migration-agents.sql` | Run |
| Growth dashboard | `supabase/migration-growth.sql` | Pending |

---

## User Preferences (Prajesh)
- Dark theme, enterprise design
- High-velocity iterative workflow
- Prefers finished products over separate components
- Legal-conscious — no LinkedIn scraping
- Wants multi-platform research, not LinkedIn-only
- Prefers AWS over Vercel for production (cost reasons)
- Deployment deferred to later
