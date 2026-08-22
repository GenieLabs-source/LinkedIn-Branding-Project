// ============================================
// PROFILES
// ============================================

export interface Profile {
  id: string;
  full_name: string | null;
  linkedin_url: string | null;
  linkedin_headline: string | null;
  linkedin_about: string | null;
  linkedin_avatar_url: string | null;
  linkedin_raw_data: Record<string, unknown> | null;
  positioning_doc: PositioningDoc | null;
  content_pillars: ContentPillar[] | null;
  content_plan: ContentPlan | null;
  voice_samples: string[] | null;
  voice_profile: VoiceProfile | null;
  posting_schedule: PostingDay[] | null;
  auto_publish: boolean;
  vacation_mode: boolean;
  linkedin_person_urn: string | null;
  onboarding_completed: boolean;
  market_intelligence: Record<string, unknown> | null;
  user_intelligence: Record<string, unknown> | null;
  brand_identity: Record<string, unknown> | null;
  anti_playbook: Record<string, unknown> | null;
  content_psychology: Record<string, unknown> | null;
  platform_playbook: Record<string, unknown> | null;
  profile_analysis: Record<string, unknown> | null;
  created_at: string;
}

export interface VoiceProfile {
  tone: string;
  sentence_length: string;
  vocabulary_level: string;
  signature_phrases: string[];
  opening_style: string;
  cta_style: string;
  emoji_usage: string;
  formatting_patterns: string[];
  banned_words: string[];
  word_count_range: { min: number; max: number };
  sample_hooks: string[];
}

export interface PostingDay {
  day: string;
  enabled: boolean;
  time: string;
}

export interface PositioningDoc {
  positioning_statement: string;
  tagline: string;
  target_audience: {
    primary: string;
    pain_points: string[];
    where_they_are: string;
  };
  content_mix: {
    stories: string;
    data: string;
    contrarian: string;
    howto: string;
    engagement: string;
  };
  differentiation: string;
  manual_actions: string[];
  automated_actions: string[];
}

export interface ContentPillar {
  name: string;
  description: string;
  why: string;
  example_topics: string[];
  content_ratio: string;
  color: string;
}

export interface ContentPlan {
  four_week_plan: WeekPlan[];
}

export interface WeekPlan {
  week: number;
  theme: string;
  posts: PlannedPost[];
}

export interface PlannedPost {
  day: string;
  pillar: string;
  type: string;
  format: PostFormat;
  topic: string;
  hook_idea: string;
  why: string;
  research_source?: string;
  format_rationale?: string;
}

// ============================================
// POSTS
// ============================================

export type PostFormat = "text" | "image" | "carousel" | "reel" | "article" | "poll";
export type PostStatus = "draft" | "review" | "approved" | "scheduled" | "posted";
export type Platform = "linkedin" | "twitter" | "instagram" | "newsletter";

export interface Post {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
  content_plain: string | null;
  pillar: string | null;
  post_type: string | null;
  format: PostFormat;
  image_url: string | null;
  carousel_url: string | null;
  carousel_data: Array<{ headline: string; body: string }> | null;
  video_url: string | null;
  score: number | null;
  score_history: ScoreEntry[] | null;
  strategy_alignment: string | null;
  status: PostStatus;
  scheduled_for: string | null;
  posted_at: string | null;
  linkedin_post_id: string | null;
  engagement_data: Record<string, unknown> | null;
  research_sources: ResearchSource[] | null;
  image_description: string | null;
  bucket: string | null;
  hook: string | null;
  repurposed_from: string | null;
  platform: Platform;
  created_at: string;
}

export interface ScoreEntry {
  score: number;
  feedback: string;
  model: string;
  round: number;
  timestamp: string;
}

export interface ResearchSource {
  title: string;
  url: string;
  relevance: string;
}

// ============================================
// COMPETITORS
// ============================================

export interface Competitor {
  id: string;
  user_id: string;
  linkedin_url: string;
  name: string | null;
  headline: string | null;
  linkedin_raw_data: Record<string, unknown> | null;
  post_data: Record<string, unknown> | null;
  analysis: CompetitorAnalysis | null;
  format_performance: FormatPerformance | null;
  best_posting_times: PostingTimeData[] | null;
  top_posts: TopPost[] | null;
  content_gaps: string[] | null;
  last_analyzed_at: string | null;
  created_at: string;
}

export interface CompetitorAnalysis {
  positioning: string;
  content_pillars: string[];
  posting_frequency: string;
  engagement_level: string;
  strengths: string[];
  weaknesses: string[];
  active_platforms?: string[];
  platform_strategy?: string;
}

export interface FormatPerformance {
  text: { avg_engagement: number; percentage: number };
  image: { avg_engagement: number; percentage: number };
  carousel: { avg_engagement: number; percentage: number };
  reel: { avg_engagement: number; percentage: number };
  article: { avg_engagement: number; percentage: number };
}

export interface PostingTimeData {
  day: string;
  hour: number;
  avg_engagement: number;
}

export interface TopPost {
  content_preview: string;
  format: PostFormat;
  likes: number;
  comments: number;
  reposts: number;
  hook: string;
  topic: string;
}

// ============================================
// CONTENT CALENDAR
// ============================================

export type CalendarStatus =
  | "planned"
  | "draft_ready"
  | "approved"
  | "scheduled"
  | "posted"
  | "skipped";

export interface CalendarEntry {
  id: string;
  user_id: string;
  post_id: string | null;
  scheduled_date: string;
  scheduled_time: string;
  bucket: string | null;
  format: PostFormat | null;
  brief: CalendarBrief | null;
  research_backing: ResearchSource[] | null;
  status: CalendarStatus;
  format_rationale: string | null;
  created_at: string;
}

export interface CalendarBrief {
  topic: string;
  pillar: string;
  angle: string;
  target_emotion: string;
  hook_direction: string;
  key_data_points: string[];
}

// ============================================
// RESEARCH PACKS
// ============================================

export interface ResearchPack {
  id: string;
  user_id: string;
  search_queries: string[];
  results: ResearchResult[];
  source_count: number;
  created_at: string;
}

export interface ResearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  bucket: string;
  key_stats: string[];
  published_date?: string;
}

// ============================================
// AGENT RUNS (audit trail)
// ============================================

export interface AgentRun {
  id: string;
  user_id: string;
  agent_name: string;
  phase: string | null;
  model_used: string | null;
  input_summary: string | null;
  output_summary: string | null;
  tokens_used: number | null;
  cost_estimate: number | null;
  duration_ms: number | null;
  status: "running" | "completed" | "failed";
  error: string | null;
  created_at: string;
}

// ============================================
// VIRAL POSTS
// ============================================

export interface ViralPost {
  id: string;
  author_name: string | null;
  author_headline: string | null;
  author_avatar_url: string | null;
  content: string;
  post_url: string | null;
  likes: number;
  comments: number;
  reposts: number;
  topic: string | null;
  post_format: string | null;
  scraped_at: string;
}

// ============================================
// ASSETS
// ============================================

export interface Asset {
  id: string;
  user_id: string;
  post_id: string | null;
  asset_type: "banner" | "post_image" | "carousel" | "meme";
  template_id: string | null;
  content_data: Record<string, unknown> | null;
  file_url: string | null;
  created_at: string;
}

// ============================================
// GROWTH
// ============================================

export interface GrowthSnapshot {
  id: string;
  user_id: string;
  followers_count: number | null;
  profile_views: number | null;
  post_impressions: number | null;
  engagement_rate: number | null;
  connection_count: number | null;
  posts_published: number;
  snapshot_date: string;
  source: "manual" | "linkedin_api" | "estimated";
  created_at: string;
}

export interface EngagementTask {
  id: string;
  user_id: string;
  task_type: "comment" | "connect" | "dm" | "engage" | "share" | "create" | "optimize";
  title: string;
  description: string | null;
  target_name: string | null;
  priority: "low" | "medium" | "high";
  completed: boolean;
  completed_at: string | null;
  due_date: string;
  recurring: boolean;
  created_at: string;
}

export interface Milestone {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  target_value: number | null;
  current_value: number;
  metric_type: "followers" | "posts" | "engagement_rate" | "impressions" | "connections" | "custom";
  status: "pending" | "in_progress" | "completed";
  target_date: string | null;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
}

// ============================================
// MARKET INTELLIGENCE
// ============================================

export interface MarketSizing {
  tam: { value: string; description: string };
  sam: { value: string; description: string };
  som: { value: string; description: string };
  maturity: "early_growth" | "growing" | "peak_saturation" | "declining";
  maturity_rationale: string;
  yoy_growth: string;
}

export interface PlatformDistribution {
  platforms: Array<{
    name: string;
    audience_percentage: number;
    dominant_format: string;
    algorithm_signal: string;
  }>;
  primary_recommendation: string;
  secondary_recommendation: string;
  cross_posting_roi: "worth_it" | "marginal" | "redundant";
}

export interface AudiencePortrait {
  demographics: {
    job_titles: string[];
    seniority_levels: string[];
    company_sizes: string[];
    top_geographies: string[];
    industries: string[];
  };
  behavioral: {
    preferred_formats: string[];
    activity_windows: Array<{ day: string; peak_hours: string }>;
    language_register: string;
    content_depth_preference: string;
  };
  pain_points: string[];
  aspirations: string[];
  content_requests: string[];
}

export interface MarketGap {
  type: "topic" | "format" | "audience" | "positioning";
  opportunity: string;
  demand_level: "high" | "medium" | "low";
  current_supply: "none" | "low" | "moderate";
  difficulty: "easy" | "medium" | "hard";
}

export interface TrendRadarItem {
  topic: string;
  status: "emerging" | "peaking" | "declining";
  window_estimate: string;
  source_platform: string;
  relevance: string;
}

// ============================================
// USER INTELLIGENCE
// ============================================

export interface CredibilityAudit {
  credentials: string[];
  quantifiable_results: string[];
  unique_experiences: string[];
  superpower: string;
  credibility_gaps: Array<{ area: string; recommendation: string }>;
}

export interface PositioningGap {
  current_perception: string;
  target_perception: string;
  mismatches: Array<{ gap: string; fix: string }>;
  overlap_with_competitors: string[];
  unique_angles: string[];
}

// ============================================
// BRAND IDENTITY & STRATEGY EXTRAS
// ============================================

export interface BrandIdentity {
  color_palette: { primary: string; secondary: string; accent: string; background: string };
  typography: { headline_font: string; body_font: string; rationale: string };
  visual_style: string;
  visual_rationale: string;
  carousel_guidelines: string;
  profile_direction: string;
}

export interface AntiPlaybook {
  topics_to_avoid: Array<{ topic: string; reason: string; alternative: string }>;
  formats_to_avoid: Array<{ format: string; reason: string }>;
  tactics_to_avoid: Array<{ tactic: string; reason: string }>;
  tone_guardrails: string[];
}

export interface ContentPsychologyFramework {
  primary_emotion: string;
  emotional_rotation: Array<{ emotion: string; when_to_use: string; example_hook: string }>;
  trust_sequence: Array<{ stage: string; content_type: string; goal: string }>;
  approved_triggers: Array<{ trigger: string; how_to_use: string; example: string }>;
  polarization_level: string;
}

// ============================================
// COMPETITOR DEEP DIVE EXTRAS
// ============================================

export interface HookMechanics {
  top_hook_types: Array<{ type: string; example: string; effectiveness: string }>;
  cta_patterns: Array<{ type: string; example: string }>;
  psychological_triggers: string[];
}

export interface PositioningIdentity {
  archetype: string;
  implicit_promise: string;
  tone_spectrum: { formal_casual: number; humble_confident: number; educational_entertaining: number };
  personal_vs_professional: string;
}

export interface CompetitorPsychology {
  dominant_emotion: string;
  emotional_range: string[];
  trust_building_pattern: string;
  community_health: string;
}

// ============================================
// VISUAL STRATEGY (competitor visual deep dive)
// ============================================

export interface VisualStrategy {
  dominant_colors: string[];
  image_style: string;
  carousel_structure: string;
  visual_branding_consistency: string;
  video_style: string;
  visual_hooks: string[];
  brand_recognition_elements: string[];
}

// ============================================
// PLATFORM-SPECIFIC PLAYBOOK
// ============================================

export interface PlatformPlaybookEntry {
  name: string;
  priority: "primary" | "secondary" | "experimental";
  content_adaptation: string;
  format_mix: Record<string, string>;
  posting_frequency: string;
  best_times: string;
  tone_adjustment: string;
  repurpose_strategy: string;
  growth_tactics: string[];
  metrics_to_track: string[];
}

export interface PlatformPlaybook {
  platforms: PlatformPlaybookEntry[];
  cross_platform_strategy: string;
  repurpose_workflow: Array<{
    source_platform: string;
    target_platform: string;
    transformation: string;
  }>;
  platform_synergies: string[];
}

// ============================================
// FULL STRATEGY DOC (stored in profile)
// ============================================

export interface FullStrategyDoc {
  positioning: PositioningDoc;
  market_intelligence: {
    market_sizing: MarketSizing;
    platform_distribution: PlatformDistribution;
    audience_portrait: AudiencePortrait;
    market_gaps: MarketGap[];
    trend_radar: TrendRadarItem[];
  } | null;
  user_intelligence: {
    credibility: CredibilityAudit;
    positioning_gaps: PositioningGap;
  } | null;
  brand_identity: BrandIdentity | null;
  anti_playbook: AntiPlaybook | null;
  content_psychology: ContentPsychologyFramework | null;
  platform_playbook: PlatformPlaybook | null;
}

// ============================================
// AI RESPONSE TYPES
// ============================================

export interface ProfileAnalysisLegacy {
  current_positioning: string;
  strengths: string[];
  gaps: string[];
  implicit_expertise: string[];
  audience_signals: string;
  voice_assessment: string;
  recommendations: string[];
}

export interface ProfileDeepAnalysis {
  scorecard: {
    overall_score: number;
    focus_areas: Array<{
      name: string;
      current_score: number;
      target_score: number;
    }>;
  };
  headline_analysis: {
    current_headline: string;
    whats_working: string[];
    gaps: string[];
    suggested_headlines: string[];
  };
  about_analysis: {
    whats_working: string[];
    gaps: string[];
    updated_summary: string;
  };
  content_quality: {
    score: number;
    whats_working: string[];
    where_it_falls_short: string[];
    key_insight: string;
  };
  thought_leadership: {
    whats_working: string[];
    whats_missing: string[];
    current_level: string;
    target_level: string;
    recommendation: string;
  };
  brand_consistency: {
    current_state: string[];
    strengths: string[];
    gaps: string[];
    recommendation: string;
  };
  profile_completeness: {
    photo_assessment: string;
    banner_analysis: {
      whats_working: string[];
      gaps: string[];
      suggested_banners: string[];
    };
    featured_section: string;
    experience_analysis: {
      strengths: string[];
      improvements: string[];
    };
  };
}

export interface CompetitorLandscape {
  competitor_summaries: CompetitorAnalysis[];
  white_space: string[];
  crowded_topics: string[];
  audience_overlap: string;
  differentiation_opportunities: string[];
}

export interface GeneratedStrategy {
  positioning_statement: string;
  tagline: string;
  target_audience: {
    primary: string;
    pain_points: string[];
    where_they_are: string;
  };
  content_pillars: ContentPillar[];
  content_mix: {
    stories: string;
    data: string;
    contrarian: string;
    howto: string;
    engagement: string;
  };
  differentiation: string;
  four_week_plan: WeekPlan[];
  manual_actions: string[];
  automated_actions: string[];
}

export interface GeneratedPost {
  hook: string;
  body: string;
  score: number;
  pillar: string;
  suggested_image: string;
  suggested_hashtags: string[];
}

export interface PostScore {
  hook_strength: { score: number; reason: string };
  strategy_alignment: { score: number; reason: string };
  readability: { score: number; reason: string };
  engagement_potential: { score: number; reason: string };
  authenticity: { score: number; reason: string };
  voice_match: { score: number; reason: string };
  overall: number;
  improvements: string[];
  rewrite_instructions: string | null;
  rewritten_version: string | null;
}
