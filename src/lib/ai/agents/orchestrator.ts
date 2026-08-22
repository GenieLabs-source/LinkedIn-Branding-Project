import { analyzeAllCompetitors } from "./competition-research";
import {
  runStrategyAgent,
  type PositioningResult,
  type BrandIdentity,
  type AntiPlaybook,
  type ContentPsychology,
  type PlatformPlaybook,
} from "./strategy";
import { writeAndScore, type WriteScoreResult } from "./writer";
import { repurposePost, type RepurposeOutput } from "./repurpose";
import {
  generateVisualForPost,
  type VisualGenerationResult,
} from "./visual";
import {
  runMarketIntelligence,
  type MarketIntelligence,
} from "./market-intelligence";
import {
  runUserIntelligence,
  type UserIntelligence,
} from "./user-intelligence";
import { runProfileAnalysis } from "./profile-analysis";
import type { ProfileDeepAnalysis } from "@/types";
import type {
  VoiceProfile,
  ContentPillar,
  PostingDay,
  ResearchResult,
  CalendarBrief,
  PostFormat,
  ResearchSource,
} from "@/types";
import type { AggregatedCompetitorIntel } from "./competition-research";

// ---------------------------------------------------------------------------
// Master Orchestrator — runs the full pipeline
//
// Layer 1: Competition Research Agent
// Layer 2: Strategy Agent (voice + positioning + research + calendar)
// Layer 3: Writer ↔ Scorer loop (per post)
// Layer 4: Visual Agent + Repurpose Agent (per approved post)
//
// This orchestrator can be called:
//   - On onboarding (full pipeline)
//   - Weekly (skip competition research, reuse existing)
//   - On-demand (generate specific posts from existing calendar)
// ---------------------------------------------------------------------------

export interface PipelineInput {
  userId: string;
  userProfile: Record<string, unknown>;
  userPosts: string[];
  goal: string;
  competitorNames: string[];
  postingSchedule: PostingDay[];
  skipCompetitorResearch?: boolean;
  existingCompetitorIntel?: AggregatedCompetitorIntel;
}

export interface PipelineOutput {
  voiceProfile: VoiceProfile;
  positioning: PositioningResult;
  pillars: ContentPillar[];
  research: ResearchResult[];
  calendar: Array<{
    day: string;
    format: PostFormat;
    format_rationale: string;
    brief: CalendarBrief;
  }>;
  posts: Array<{
    brief: CalendarBrief;
    format: PostFormat;
    writeResult: WriteScoreResult;
    visual: VisualGenerationResult | null;
    repurposed: RepurposeOutput | null;
  }>;
  competitorIntel: AggregatedCompetitorIntel;
  marketIntelligence: MarketIntelligence | null;
  userIntelligence: UserIntelligence | null;
  brandIdentity: BrandIdentity | null;
  antiPlaybook: AntiPlaybook | null;
  contentPsychology: ContentPsychology | null;
  platformPlaybook: PlatformPlaybook | null;
  profileAnalysis: ProfileDeepAnalysis | null;
}

export async function runFullPipeline(
  input: PipelineInput,
  onProgress?: (phase: string, detail: string) => void
): Promise<PipelineOutput> {
  const progress = onProgress || (() => {});

  // ─── Layer 1: Competition Research + Market Intelligence + User Intelligence ───
  let competitorIntel: AggregatedCompetitorIntel;
  let marketIntelligence: MarketIntelligence | null = null;
  let userIntelligence: UserIntelligence | null = null;
  let profileAnalysis: ProfileDeepAnalysis | null = null;

  if (input.skipCompetitorResearch && input.existingCompetitorIntel) {
    competitorIntel = input.existingCompetitorIntel;
    progress("competition", "Using existing competitor analysis");
  } else {
    progress("competition", "Analyzing competitors + market + user intelligence...");

    const niche = (input.userProfile.industry as string) || input.goal;
    const country = (input.userProfile.country as string) || "global";

    const [compResult, marketResult, userResult, profileResult] = await Promise.all([
      analyzeAllCompetitors(input.competitorNames, input.goal),
      runMarketIntelligence({ niche, country, goal: input.goal }).catch(() => null),
      runUserIntelligence({
        userProfile: input.userProfile,
        userPosts: input.userPosts,
        goal: input.goal,
      }).catch(() => null),
      runProfileAnalysis({
        userProfile: input.userProfile,
        userPosts: input.userPosts,
      }).catch(() => null),
    ]);

    competitorIntel = compResult.aggregated;
    marketIntelligence = marketResult;
    userIntelligence = userResult;
    profileAnalysis = profileResult;
    progress("competition", `Analyzed ${compResult.competitors.length} competitors`);
  }

  // ─── Layer 2: Strategy Agent (all phases including D2/D3/D4) ───
  progress("strategy", "Building voice profile...");
  const strategyResult = await runStrategyAgent({
    userProfile: input.userProfile,
    userPosts: input.userPosts,
    goal: input.goal,
    competitorIntel,
    postingSchedule: input.postingSchedule,
    marketIntel: marketIntelligence
      ? {
          audience_portrait: marketIntelligence.audience_portrait,
          market_gaps: marketIntelligence.market_gaps,
          trend_radar: marketIntelligence.trend_radar,
        }
      : undefined,
    userIntel: userIntelligence
      ? {
          credibility: userIntelligence.credibility_audit,
          positioning_gaps: userIntelligence.positioning_gap_analysis,
        }
      : undefined,
  });

  progress("strategy", `Generated ${strategyResult.calendar.entries.length} calendar entries`);

  // ─── Layer 3: Writer ↔ Scorer loop (per calendar entry) ───
  const posts: PipelineOutput["posts"] = [];

  for (const entry of strategyResult.calendar.entries) {
    progress("writing", `Writing ${entry.format} post: ${entry.brief.topic}`);

    const researchSources: ResearchSource[] = entry.research_sources.map((rs) => ({
      title: rs.title,
      url: rs.url,
      relevance: rs.relevance,
    }));

    const writeResult = await writeAndScore(
      entry.brief,
      strategyResult.voiceProfile,
      researchSources,
      entry.format
    );

    progress(
      "writing",
      `Post scored ${writeResult.finalScore.overall}/10 after ${writeResult.rounds} round(s)`
    );

    // ─── Layer 4a: Visual generation (for image/reel posts) ───
    let visual: VisualGenerationResult | null = null;
    if (
      writeResult.approved &&
      (entry.format === "image" || entry.format === "reel" || entry.format === "carousel")
    ) {
      progress("visual", `Generating ${entry.format} visual...`);
      try {
        const reelMotion = writeResult.finalDraft.reel_script
          ? `${writeResult.finalDraft.reel_script.visual_notes}. ${writeResult.finalDraft.reel_script.hook}`
          : undefined;
        visual = await generateVisualForPost(
          entry.format,
          writeResult.finalDraft.image_description || null,
          reelMotion
        );
      } catch (err) {
        progress("visual", `Visual generation skipped: ${err instanceof Error ? err.message : "unknown error"}`);
      }
    }

    // ─── Layer 4b: Repurpose (only for approved posts) ───
    let repurposed: RepurposeOutput | null = null;
    if (writeResult.approved) {
      progress("repurpose", "Repurposing for other platforms...");
      repurposed = await repurposePost(
        writeResult.finalDraft.body,
        strategyResult.voiceProfile
      );
    }

    posts.push({
      brief: entry.brief,
      format: entry.format,
      writeResult,
      visual,
      repurposed,
    });
  }

  return {
    voiceProfile: strategyResult.voiceProfile,
    positioning: strategyResult.positioning,
    pillars: strategyResult.pillars,
    research: strategyResult.research,
    calendar: strategyResult.calendar.entries.map((e) => ({
      day: e.day,
      format: e.format,
      format_rationale: e.format_rationale,
      brief: e.brief,
    })),
    posts,
    competitorIntel,
    marketIntelligence,
    userIntelligence,
    brandIdentity: strategyResult.brandIdentity,
    antiPlaybook: strategyResult.antiPlaybook,
    contentPsychology: strategyResult.contentPsychology,
    platformPlaybook: strategyResult.platformPlaybook,
    profileAnalysis,
  };
}

// ---------------------------------------------------------------------------
// Single post generation (for on-demand use from the calendar UI)
// ---------------------------------------------------------------------------

export async function generateSinglePost(
  brief: CalendarBrief,
  format: PostFormat,
  voiceProfile: VoiceProfile,
  researchSources: ResearchSource[]
): Promise<{
  writeResult: WriteScoreResult;
  visual: VisualGenerationResult | null;
  repurposed: RepurposeOutput | null;
}> {
  const writeResult = await writeAndScore(
    brief,
    voiceProfile,
    researchSources,
    format
  );

  let visual: VisualGenerationResult | null = null;
  if (
    writeResult.approved &&
    (format === "image" || format === "reel" || format === "carousel")
  ) {
    try {
      const reelMotion = writeResult.finalDraft.reel_script
        ? `${writeResult.finalDraft.reel_script.visual_notes}. ${writeResult.finalDraft.reel_script.hook}`
        : undefined;
      visual = await generateVisualForPost(
        format,
        writeResult.finalDraft.image_description || null,
        reelMotion
      );
    } catch {
      // Visual generation is non-blocking
    }
  }

  let repurposed: RepurposeOutput | null = null;
  if (writeResult.approved) {
    repurposed = await repurposePost(
      writeResult.finalDraft.body,
      voiceProfile
    );
  }

  return { writeResult, visual, repurposed };
}
