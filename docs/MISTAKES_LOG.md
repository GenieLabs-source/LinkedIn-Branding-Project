# ContentEngine — Mistakes Log

Tracking bugs, bad decisions, and things that broke so we don't repeat them.

---

## BUG-001: `replace_all` on "Linkedin" broke variable names
**When**: Session 2, Settings page  
**What happened**: Used `replace_all` to change `Linkedin` icon import to `Link2` (since `lucide-react` doesn't export `Linkedin`). This also changed all variable names containing "Linkedin" — `setLinkedinUrl` became `setLink2Url`, `linkedinConnected` became `link2Connected`, etc.  
**Fix**: Rewrote the entire settings page with correct variable names.  
**Lesson**: Never use `replace_all` on strings that appear in both import names and variable names. Do targeted replacements instead.

---

## BUG-002: `reel_script` type mismatch in orchestrator
**When**: Session 2, Visual agent integration  
**What happened**: Orchestrator passed `writeResult.finalDraft.reel_script` directly to `generateVisualForPost()` expecting a string, but `reel_script` is an object `{ hook, body, cta, visual_notes }`.  
**Fix**: Converted to string: `writeResult.finalDraft.reel_script.visual_notes + ". " + writeResult.finalDraft.reel_script.hook`  
**Lesson**: Always check type definitions before passing data between agents.

---

## BUG-003: Proxycurl import left in analyze-profile route after deletion
**When**: Session 2, after deleting `proxycurl.ts`  
**What happened**: `src/app/api/strategy/analyze-profile/route.ts` still had `import { fetchLinkedInProfile } from "@/lib/linkedin/proxycurl"`. Build broke with module-not-found.  
**Fix**: Removed the import and rewrote route to use existing Supabase profile data.  
**Lesson**: When deleting a module, grep for all imports of that module across the codebase first.

---

## BUG-004: suggest-competitors returned LinkedIn URLs after Proxycurl removal
**When**: Session 2, competitor research flow  
**What happened**: The suggest-competitors API route still used pure LLM generation to produce competitor suggestions with `linkedin_url` fields — hallucinated URLs. The onboarding page had already been updated to expect `name` only.  
**Fix**: Rewrote the route to use Tavily web search + LLM analysis, returning only `{ name, why }`.  
**Lesson**: When refactoring a data flow, update ALL endpoints in the chain, not just the consumer.

---

## BUG-005: Tavily API 404 errors in dev server logs
**When**: Session 2, testing competitor research  
**What happened**: Server logs showed `404 <!DOCTYPE html>...` from Tavily API. The API was actually fine — the errors were from a stale server session that started before the Tavily API key was set in `.env.local`.  
**Fix**: Restarted the dev server to pick up the new env vars.  
**Lesson**: Always restart the dev server after adding new env vars. Stale logs from a reused server can be misleading.

---

## BUG-006: Calendar page still used `competitorUrls` instead of `competitorNames`
**When**: Session 2, after Proxycurl removal  
**What happened**: `handleGeneratePipeline()` in the calendar page sent `competitorUrls: []` but the pipeline route expected `competitorNames`.  
**Fix**: Changed to `competitorNames: []`.  
**Lesson**: Search the entire codebase for the old field name when renaming API parameters.

---

## DECISION-001: Proxycurl was a legal risk
**When**: Session 2  
**What happened**: Initially used Proxycurl for LinkedIn profile scraping. User identified this as a legal risk — scraping LinkedIn data can lead to lawsuits (LinkedIn v. HiQ Labs precedent may not protect all scrapers).  
**Decision**: Removed entirely. Replaced with Tavily web search for public information only.  
**Impact**: Competitor research now covers ALL platforms (LinkedIn, Twitter, Instagram, TikTok, YouTube, Reddit) via web search instead of just LinkedIn profiles. This is actually a better product.

---

## DECISION-002: Vercel is expensive for this product
**When**: Session 2  
**What happened**: Considered Vercel for deployment. But:
- Function execution timeout limits (pipeline can take 2-5 minutes)
- Costs scale poorly for a paid SaaS product
- Serverless pricing on long-running AI pipelines adds up  
**Decision**: Will deploy to AWS instead (deferred to post-MVP).  
**Impact**: No deployment blockers for MVP development.

---

## Template for new entries:

```
## BUG-XXX: Short description
**When**: Session X, context  
**What happened**: Description  
**Fix**: What was done  
**Lesson**: What to remember  
```
