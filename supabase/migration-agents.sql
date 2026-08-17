-- ContentEngine — Agentic System Migration
-- Run this in the Supabase SQL Editor AFTER the initial schema.sql

-- ============================================
-- PROFILES: add voice profile + scheduling
-- ============================================
alter table public.profiles
  add column if not exists voice_profile jsonb,
  add column if not exists posting_schedule jsonb default '[
    {"day": "monday", "enabled": true, "time": "09:00"},
    {"day": "tuesday", "enabled": true, "time": "09:00"},
    {"day": "wednesday", "enabled": true, "time": "09:00"},
    {"day": "thursday", "enabled": true, "time": "09:00"},
    {"day": "friday", "enabled": true, "time": "09:00"},
    {"day": "saturday", "enabled": false, "time": "09:00"},
    {"day": "sunday", "enabled": false, "time": "09:00"}
  ]'::jsonb,
  add column if not exists auto_publish boolean default false,
  add column if not exists vacation_mode boolean default false,
  add column if not exists linkedin_access_token text,
  add column if not exists linkedin_refresh_token text,
  add column if not exists linkedin_token_expires_at timestamptz,
  add column if not exists linkedin_person_urn text;

-- ============================================
-- POSTS: expand format types + research backing
-- ============================================
alter table public.posts
  drop constraint if exists posts_format_check;

alter table public.posts
  add constraint posts_format_check
  check (format in ('text', 'image', 'carousel', 'reel', 'article', 'poll'));

alter table public.posts
  add column if not exists research_sources jsonb,
  add column if not exists score_history jsonb default '[]'::jsonb,
  add column if not exists image_description text,
  add column if not exists video_url text,
  add column if not exists bucket text,
  add column if not exists hook text,
  add column if not exists repurposed_from uuid references public.posts(id) on delete set null,
  add column if not exists platform text default 'linkedin'
    check (platform in ('linkedin', 'twitter', 'instagram', 'newsletter'));

-- ============================================
-- COMPETITORS: add format performance tracking
-- ============================================
alter table public.competitors
  add column if not exists format_performance jsonb,
  add column if not exists best_posting_times jsonb,
  add column if not exists top_posts jsonb,
  add column if not exists content_gaps jsonb,
  add column if not exists last_analyzed_at timestamptz;

-- ============================================
-- RESEARCH PACKS
-- ============================================
create table if not exists public.research_packs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  search_queries text[] not null,
  results jsonb not null,
  source_count integer default 0,
  created_at timestamptz default now()
);

alter table public.research_packs enable row level security;

create policy "Users can view own research"
  on public.research_packs for select
  using (auth.uid() = user_id);

create policy "Users can insert own research"
  on public.research_packs for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own research"
  on public.research_packs for delete
  using (auth.uid() = user_id);

create index if not exists idx_research_packs_user_id
  on public.research_packs(user_id);

-- ============================================
-- CONTENT CALENDAR
-- ============================================
create table if not exists public.content_calendar (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete set null,
  scheduled_date date not null,
  scheduled_time time default '09:00',
  bucket text,
  format text check (format in ('text', 'image', 'carousel', 'reel', 'article', 'poll')),
  brief jsonb,
  research_backing jsonb,
  status text default 'planned'
    check (status in ('planned', 'draft_ready', 'approved', 'scheduled', 'posted', 'skipped')),
  format_rationale text,
  created_at timestamptz default now()
);

alter table public.content_calendar enable row level security;

create policy "Users can view own calendar"
  on public.content_calendar for select
  using (auth.uid() = user_id);

create policy "Users can insert own calendar"
  on public.content_calendar for insert
  with check (auth.uid() = user_id);

create policy "Users can update own calendar"
  on public.content_calendar for update
  using (auth.uid() = user_id);

create policy "Users can delete own calendar"
  on public.content_calendar for delete
  using (auth.uid() = user_id);

create index if not exists idx_calendar_user_date
  on public.content_calendar(user_id, scheduled_date);

-- ============================================
-- AGENT RUNS (audit trail)
-- ============================================
create table if not exists public.agent_runs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  agent_name text not null,
  phase text,
  model_used text,
  input_summary text,
  output_summary text,
  tokens_used integer,
  cost_estimate numeric,
  duration_ms integer,
  status text default 'running'
    check (status in ('running', 'completed', 'failed')),
  error text,
  created_at timestamptz default now()
);

alter table public.agent_runs enable row level security;

create policy "Users can view own agent runs"
  on public.agent_runs for select
  using (auth.uid() = user_id);

create policy "System can insert agent runs"
  on public.agent_runs for insert
  with check (auth.uid() = user_id);

create index if not exists idx_agent_runs_user_id
  on public.agent_runs(user_id, created_at desc);
