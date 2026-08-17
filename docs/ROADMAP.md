# ContentEngine — Product Roadmap

## Legend
- [x] Done
- [~] In Progress
- [ ] Not Started

---

## Phase 1: Foundation (Session 1) — COMPLETE

- [x] Project setup (Next.js 15, Tailwind, shadcn/ui)
- [x] Supabase schema + auth (email, Google OAuth)
- [x] Dashboard shell with sidebar navigation
- [x] Landing page
- [x] Strategy dashboard (radar chart, profile card, competitor cards)
- [x] Content editor with LinkedIn preview
- [x] Unicode text formatter
- [x] Content library page
- [x] Free tools suite (7 tools for SEO)
  - [x] Hook generator
  - [x] Headline generator
  - [x] Hashtag finder
  - [x] Post scorer
  - [x] Character counter
  - [x] Text formatter
  - [x] Post preview
- [x] Create hub (image, banner, carousel pages)

---

## Phase 2: Agentic AI System (Session 2) — COMPLETE

- [x] Multi-model router (OpenRouter: Claude Sonnet 4, DeepSeek V3, Llama 4 Maverick)
- [x] Supabase migration for agent tables
- [x] Competition Research Agent (Tavily web search, multi-platform)
- [x] Strategy Agent (5-phase: voice → positioning → research → buckets → calendar)
- [x] Writer Agent (6 formats: text, image, carousel, reel, article, poll)
- [x] Scorer Agent (6 criteria, strict scoring)
- [x] Writer↔Scorer feedback loop (max 3 rounds, threshold ≥7)
- [x] Visual Agent (fal.ai: Flux 2 Schnell, Seedream 3.0, Wan 2.1)
- [x] Repurpose Agent (LinkedIn → Twitter, Instagram, Newsletter)
- [x] Orchestrator (full pipeline + single post generation)
- [x] Content Calendar Dashboard (week/month view, schedule settings)
- [x] LinkedIn OAuth 2.0 (connect, disconnect, token management)
- [x] Auto-publish to LinkedIn (UGC Post API, image upload)
- [x] Pricing page (4 tiers, cost transparency, margin calculator)
- [x] Remove Proxycurl (legal risk — replaced with Tavily)
- [x] Multi-platform competitor research (LinkedIn, Twitter, Instagram, TikTok, YouTube, Reddit)
- [x] Strategy onboarding → pipeline flow (names not URLs)

---

## Phase 3: Finished Products & Growth (Session 3) — IN PROGRESS

- [x] Carousel visual generation (cover image via Flux 2)
- [x] LinkedIn-style post preview component
- [x] Growth dashboard migration SQL
- [~] Calendar shows finished post products (text+image, carousel slides, reel video)
- [ ] Growth Dashboard page
  - [ ] Goal roadmap graph (milestones toward user's goal)
  - [ ] Post performance tracking (which posts gained traction)
  - [ ] Follower growth chart (manual input + LinkedIn API)
  - [ ] Engagement action items (comment, connect, DM recommendations)
  - [ ] Weekly performance summary
- [ ] Growth API routes (metrics, tasks, snapshots)
- [ ] Growth nav item in dashboard shell
- [ ] Run `migration-growth.sql` in Supabase

---

## Phase 4: Polish & Testing — NOT STARTED

- [ ] End-to-end pipeline test with real API calls
- [ ] Error handling for API failures (rate limits, timeouts)
- [ ] Loading states and progress indicators for pipeline
- [ ] Post editing flow (edit generated content before publishing)
- [ ] Regenerate individual posts from calendar
- [ ] Image/visual regeneration if unsatisfied
- [ ] Mobile responsive testing for all pages
- [ ] Onboarding improvements (better error messages, retry logic)

---

## Phase 5: LinkedIn Integration — PARTIALLY DONE

- [x] OAuth 2.0 flow (connect/disconnect)
- [x] Token storage and expiry tracking
- [x] Publish text posts via UGC API
- [x] Upload and publish image posts
- [ ] Create LinkedIn Developer App (needs manual setup)
- [ ] Set real LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET
- [ ] Test OAuth flow end-to-end
- [ ] Fetch post analytics (impressions, likes, comments)
- [ ] Scheduled auto-posting (cron or queue)
- [ ] Carousel document upload to LinkedIn
- [ ] Video upload to LinkedIn

---

## Phase 6: Deployment — NOT STARTED

- [ ] Choose AWS service (ECS, Lambda, or EC2)
- [ ] Set up production Supabase instance
- [ ] Configure production env vars
- [ ] Set up CI/CD pipeline
- [ ] Custom domain setup
- [ ] SSL/TLS configuration
- [ ] Monitoring and alerting
- [ ] Error tracking (Sentry or similar)

---

## Phase 7: Monetization — NOT STARTED

- [x] Pricing page built with 4 tiers
- [ ] Stripe integration for payments
- [ ] Usage tracking per user (posts generated, pipelines run)
- [ ] Plan limits enforcement
- [ ] Subscription management (upgrade, downgrade, cancel)
- [ ] Free trial flow
- [ ] Usage dashboard for admins

---

## Phase 8: Growth Features — NOT STARTED

- [ ] Team/workspace support
- [ ] Content approval workflows
- [ ] A/B testing for hooks
- [ ] Best posting time recommendations (based on data)
- [ ] Content performance predictions
- [ ] Trending topic alerts
- [ ] Competitor monitoring (periodic re-analysis)
- [ ] Email digest of weekly performance
- [ ] White-label option for agencies

---

## Quick Stats

| Category | Done | In Progress | Remaining |
|----------|------|-------------|-----------|
| Foundation | 15 | 0 | 0 |
| AI Agents | 17 | 0 | 0 |
| Finished Products | 3 | 1 | 6 |
| Polish & Testing | 0 | 0 | 8 |
| LinkedIn | 5 | 0 | 6 |
| Deployment | 0 | 0 | 8 |
| Monetization | 1 | 0 | 6 |
| Growth Features | 0 | 0 | 9 |
| **Total** | **41** | **1** | **43** |

---

## Immediate Next Steps (Priority Order)

1. Finish calendar → finished products flow
2. Build Growth Dashboard (goal roadmap, engagement tasks)
3. Run `migration-growth.sql` in Supabase
4. End-to-end test with real API calls
5. Create LinkedIn Developer App
6. AWS deployment setup
