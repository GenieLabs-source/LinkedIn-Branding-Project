# ContentEngine — Things That Are Working

Tracking confirmed working features and subsystems.

---

## Infrastructure

| Component | Status | Verified |
|-----------|--------|----------|
| Next.js 15 dev server | Working | Starts clean, no errors |
| TypeScript compilation | Working | `npx tsc --noEmit` — 0 errors |
| Supabase auth (email/password) | Working | Login/signup flow |
| Supabase auth (Google OAuth) | Working | OAuth callback |
| Supabase RLS policies | Working | All tables protected |
| Middleware (auth redirect) | Working | Unauthenticated → /login |
| Dashboard layout (sidebar) | Working | Desktop + mobile responsive |

## API Keys & External Services

| Service | Status | Verified How |
|---------|--------|-------------|
| OpenRouter API | Configured | Key set in .env.local |
| Tavily API | Working | Tested via curl — 200 OK with real results |
| fal.ai API | Configured | Key set in .env.local |
| Supabase | Working | Auth + DB queries working |
| LinkedIn OAuth | Placeholder | Client ID/Secret need real LinkedIn app |

## AI Agents

| Agent | File | Status | Notes |
|-------|------|--------|-------|
| Multi-model Router | `src/lib/ai/router.ts` | Built | OpenRouter with 3 models |
| Competition Research | `src/lib/ai/agents/competition-research.ts` | Built | Tavily + Llama 4, multi-platform |
| Strategy Agent | `src/lib/ai/agents/strategy.ts` | Built | 5-phase pipeline |
| Writer Agent | `src/lib/ai/agents/writer.ts` | Built | Format-aware, all 6 formats |
| Scorer Agent | `src/lib/ai/agents/writer.ts` | Built | 6-criteria scoring |
| Writer↔Scorer Loop | `src/lib/ai/agents/writer.ts` | Built | Max 3 rounds, threshold ≥7 |
| Visual Agent | `src/lib/ai/agents/visual.ts` | Built | Flux 2, Seedream 3, Wan 2.1 |
| Repurpose Agent | `src/lib/ai/agents/repurpose.ts` | Built | Twitter, Instagram, Newsletter |
| Orchestrator | `src/lib/ai/agents/orchestrator.ts` | Built | Full pipeline + single post |

## Pages & UI

| Page | Route | Status | Notes |
|------|-------|--------|-------|
| Landing | `/` | Working | |
| Login | `/login` | Working | Email + Google |
| Signup | `/signup` | Working | |
| Strategy Dashboard | `/strategy` | Working | Radar chart, profile card |
| Onboarding | `/strategy/onboarding` | Working | 3-step: URL → goal → competitors |
| Content Calendar | `/calendar` | Working | Week/month view, generate pipeline |
| Content Library | `/content` | Working | Post listing |
| Post Editor | `/content/editor` | Working | LinkedIn preview, Unicode formatting |
| Create Hub | `/create` | Working | Image, banner, carousel |
| Analytics | `/analytics` | Placeholder | Needs data |
| Library | `/library` | Working | |
| Settings | `/settings` | Working | Profile, LinkedIn connect |
| Pricing | `/settings/pricing` | Working | 4 tiers, cost transparency |
| Free Tools (7) | `/tools/*` | Working | All 7 tools functional |

## API Routes

| Route | Method | Status | Notes |
|-------|--------|--------|-------|
| `/api/agents/run-pipeline` | POST | Built | Full pipeline execution |
| `/api/agents/generate-post` | POST | Built | Single post with visuals |
| `/api/agents/generate-visual` | POST | Built | Standalone visual generation |
| `/api/strategy/analyze-profile` | POST | Built | Uses Supabase profile data |
| `/api/strategy/suggest-competitors` | POST | Built | Tavily search + LLM |
| `/api/content/generate-post` | POST | Built | |
| `/api/content/score-post` | POST | Built | |
| `/api/content/generate-hooks` | POST | Built | |
| `/api/content/generate-headlines` | POST | Built | |
| `/api/linkedin` | GET | Built | OAuth initiate |
| `/api/linkedin/callback` | GET | Built | OAuth redirect handler |
| `/api/linkedin/publish` | POST | Built | Auto-publish to LinkedIn |

## Data Flow (verified chain)

1. Onboarding sends `competitorNames` → `/api/agents/run-pipeline` 
2. Pipeline route passes `competitorNames` to orchestrator
3. Orchestrator calls competition research with Tavily web search
4. Strategy agent produces voice profile + calendar
5. Writer generates format-specific content
6. Scorer evaluates and sends feedback
7. Visual agent generates images/video for visual formats
8. Posts saved to Supabase with all data
9. Calendar UI shows entries with status tracking

## Components

| Component | File | Status |
|-----------|------|--------|
| PostPreview | `src/components/post-preview.tsx` | Built — LinkedIn-style preview |
| DashboardShell | `src/components/dashboard-shell.tsx` | Working |
| StrategyDashboard | `src/components/strategy/strategy-dashboard.tsx` | Working |
| RadarChart | `src/components/strategy/radar-chart.tsx` | Working |
| ProfileCard | `src/components/strategy/profile-card.tsx` | Working |
| CompetitorCard | `src/components/strategy/competitor-card.tsx` | Working |
| LinkedInEditor | `src/components/editor/linkedin-editor.tsx` | Working |
| LinkedInPreview | `src/components/editor/linkedin-preview.tsx` | Working |
| UnicodeFormatter | `src/components/editor/unicode-formatter.ts` | Working |
