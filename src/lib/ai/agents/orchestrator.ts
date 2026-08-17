import { analyzeAllCompetitors } from "./competition-research";
import { runStrategyAgent } from "./strategy";
import { writeAndScore, type WriteScoreResult } from "./writer";
import { repurposePost, type RepurposeOutput } from "./repurpose";
import {
  generateVisualForPost,
  type VisualGenerationResult,
} from "./visual";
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
}

export async function runFullPipeline(
  input: PipelineInput,
  onProgress?: (phase: string, detail: string) => void
): Promise<PipelineOutput> {
  const progress = onProgress || (() => {});

  // ─── Layer 1: Competition Research ───
  let competitorIntel: AggregatedCompetitorIntel;

  if (input.skipCompetitorResearch && input.existingCompetitorIntel) {
    competitorIntel = input.existingCompetitorIntel;
    progress("competition", "Using existing competitor analysis");
  } else {
    progress("competition", "Analyzing competitors...");
    const compResult = await analyzeAllCompetitors(
      input.competitorNames,
      input.goal
    );
    competitorIntel = compResult.aggregated;
    progress("competition", `Analyzed ${compResult.competitors.length} competitors`);
  }

  // ─── Layer 2: Strategy Agent (all phases) ───
  progress("strategy", "Building voice profile...");
  const strategyResult = await runStrategyAgent({
    userProfile: input.userProfile,
    userPosts: input.userPosts,
    goal: input.goal,
    competitorIntel,
    postingSchedule: input.postingSchedule,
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
