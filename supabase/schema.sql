-- ContentEngine — Supabase Schema
-- Run this in the Supabase SQL Editor after creating your project

-- Enable pgvector for future RAG features
create extension if not exists vector with schema extensions;

-- ============================================
-- PROFILES
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  linkedin_url text,
  linkedin_headline text,
  linkedin_about text,
  linkedin_avatar_url text,
  linkedin_raw_data jsonb,
  positioning_doc jsonb,
  content_pillars jsonb,
  content_plan jsonb,
  voice_samples text[],
  voice_profile jsonb,
  posting_schedule jsonb,
  auto_publish boolean default false,
  vacation_mode boolean default false,
  linkedin_person_urn text,
  onboarding_completed boolean default false,
  market_intelligence jsonb,
  user_intelligence jsonb,
  brand_identity jsonb,
  anti_playbook jsonb,
  content_psychology jsonb,
  platform_playbook jsonb,
  profile_analysis jsonb,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ============================================
-- COMPETITORS
-- ============================================
create table public.competitors (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  linkedin_url text not null,
  name text,
  headline text,
  linkedin_raw_data jsonb,
  post_data jsonb,
  analysis jsonb,
  format_performance jsonb,
  best_posting_times jsonb,
  top_posts jsonb,
  content_gaps jsonb,
  last_analyzed_at timestamptz,
  created_at timestamptz default now()
);

alter table public.competitors enable row level security;

create policy "Users can view own competitors"
  on public.competitors for select
  using (auth.uid() = user_id);

create policy "Users can insert own competitors"
  on public.competitors for insert
  with check (auth.uid() = user_id);

create policy "Users can update own competitors"
  on public.competitors for update
  using (auth.uid() = user_id);

create policy "Users can delete own competitors"
  on public.competitors for delete
  using (auth.uid() = user_id);

create index idx_competitors_user_id on public.competitors(user_id);


-- ============================================
-- POSTS
-- ============================================
create table public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text,
  content text not null,
  content_plain text,
  pillar text,
  post_type text,
  format text default 'text' check (format in ('text', 'image', 'carousel', 'poll')),
  image_url text,
  carousel_url text,
  score numeric,
  strategy_alignment text,
  status text default 'draft' check (status in ('draft', 'review', 'approved', 'scheduled', 'posted')),
  scheduled_for timestamptz,
  posted_at timestamptz,
  linkedin_post_id text,
  engagement_data jsonb,
  created_at timestamptz default now()
);

alter table public.posts enable row level security;

create policy "Users can view own posts"
  on public.posts for select
  using (auth.uid() = user_id);

create policy "Users can insert own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own posts"
  on public.posts for update
  using (auth.uid() = user_id);

create policy "Users can delete own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

create index idx_posts_user_id on public.posts(user_id);
create index idx_posts_status on public.posts(status);
create index idx_posts_created_at on public.posts(created_at desc);


-- ============================================
-- VIRAL POSTS (public read)
-- ============================================
create table public.viral_posts (
  id uuid default gen_random_uuid() primary key,
  author_name text,
  author_headline text,
  author_avatar_url text,
  content text not null,
  post_url text,
  likes integer default 0,
  comments integer default 0,
  reposts integer default 0,
  topic text,
  post_format text,
  scraped_at timestamptz default now()
);

alter table public.viral_posts enable row level security;

create policy "Anyone can read viral posts"
  on public.viral_posts for select
  using (true);


-- ============================================
-- ASSETS
-- ============================================
create table public.assets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete set null,
  asset_type text not null check (asset_type in ('banner', 'post_image', 'carousel', 'meme')),
  template_id text,
  content_data jsonb,
  file_url text,
  created_at timestamptz default now()
);

alter table public.assets enable row level security;

create policy "Users can view own assets"
  on public.assets for select
  using (auth.uid() = user_id);

create policy "Users can insert own assets"
  on public.assets for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own assets"
  on public.assets for delete
  using (auth.uid() = user_id);

create index idx_assets_user_id on public.assets(user_id);


-- ============================================
-- CONTENT CALENDAR
-- ============================================
create table public.content_calendar (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete set null,
  scheduled_date date not null,
  scheduled_time text default '09:00',
  bucket text,
  format text,
  brief jsonb,
  research_backing jsonb,
  status text default 'planned' check (status in ('planned', 'draft_ready', 'approved', 'scheduled', 'posted', 'skipped')),
  format_rationale text,
  created_at timestamptz default now()
);

alter table public.content_calendar enable row level security;

create policy "Users can view own calendar" on public.content_calendar for select using (auth.uid() = user_id);
create policy "Users can insert own calendar" on public.content_calendar for insert with check (auth.uid() = user_id);
create policy "Users can update own calendar" on public.content_calendar for update using (auth.uid() = user_id);
create policy "Users can delete own calendar" on public.content_calendar for delete using (auth.uid() = user_id);

create index idx_calendar_user_date on public.content_calendar(user_id, scheduled_date);


-- ============================================
-- RESEARCH PACKS
-- ============================================
create table public.research_packs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  search_queries text[],
  results jsonb,
  source_count integer default 0,
  created_at timestamptz default now()
);

alter table public.research_packs enable row level security;

create policy "Users can view own research" on public.research_packs for select using (auth.uid() = user_id);
create policy "Users can insert own research" on public.research_packs for insert with check (auth.uid() = user_id);


-- ============================================
-- AGENT RUNS (audit trail)
-- ============================================
create table public.agent_runs (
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
  status text default 'running' check (status in ('running', 'completed', 'failed')),
  error text,
  created_at timestamptz default now()
);

alter table public.agent_runs enable row level security;

create policy "Users can view own runs" on public.agent_runs for select using (auth.uid() = user_id);
create policy "Users can insert own runs" on public.agent_runs for insert with check (auth.uid() = user_id);
create policy "Users can update own runs" on public.agent_runs for update using (auth.uid() = user_id);


-- ============================================
-- GROWTH SNAPSHOTS
-- ============================================
create table public.growth_snapshots (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  followers_count integer,
  profile_views integer,
  post_impressions integer,
  engagement_rate numeric,
  connection_count integer,
  posts_published integer default 0,
  snapshot_date date not null,
  source text default 'manual' check (source in ('manual', 'linkedin_api', 'estimated')),
  created_at timestamptz default now(),
  unique (user_id, snapshot_date)
);

alter table public.growth_snapshots enable row level security;

create policy "Users can view own snapshots" on public.growth_snapshots for select using (auth.uid() = user_id);
create policy "Users can insert own snapshots" on public.growth_snapshots for insert with check (auth.uid() = user_id);


-- ============================================
-- ENGAGEMENT TASKS
-- ============================================
create table public.engagement_tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  task_type text not null check (task_type in ('comment', 'connect', 'dm', 'engage', 'share', 'create', 'optimize')),
  title text not null,
  description text,
  target_name text,
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  completed boolean default false,
  completed_at timestamptz,
  due_date date not null,
  recurring boolean default false,
  created_at timestamptz default now()
);

alter table public.engagement_tasks enable row level security;

create policy "Users can view own tasks" on public.engagement_tasks for select using (auth.uid() = user_id);
create policy "Users can insert own tasks" on public.engagement_tasks for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks" on public.engagement_tasks for update using (auth.uid() = user_id);


-- ============================================
-- MILESTONES
-- ============================================
create table public.milestones (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  target_value integer,
  current_value integer default 0,
  metric_type text default 'custom' check (metric_type in ('followers', 'posts', 'engagement_rate', 'impressions', 'connections', 'custom')),
  status text default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  target_date date,
  completed_at timestamptz,
  sort_order integer default 0,
  created_at timestamptz default now()
);

alter table public.milestones enable row level security;

create policy "Users can view own milestones" on public.milestones for select using (auth.uid() = user_id);
create policy "Users can insert own milestones" on public.milestones for insert with check (auth.uid() = user_id);
create policy "Users can update own milestones" on public.milestones for update using (auth.uid() = user_id);


-- ============================================
-- STORAGE
-- ============================================
insert into storage.buckets (id, name, public)
values ('assets', 'assets', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload assets"
  on storage.objects for insert
  with check (
    bucket_id = 'assets'
    and auth.role() = 'authenticated'
  );

create policy "Anyone can view assets"
  on storage.objects for select
  using (bucket_id = 'assets');

create policy "Users can delete own assets"
  on storage.objects for delete
  using (
    bucket_id = 'assets'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
