-- ContentEngine — Growth Dashboard Migration
-- Run this in the Supabase SQL Editor AFTER migration-agents.sql

-- ============================================
-- POSTS: add carousel data storage
-- ============================================
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS carousel_data jsonb;

-- ============================================
-- GROWTH SNAPSHOTS — periodic metric tracking
-- ============================================
CREATE TABLE IF NOT EXISTS public.growth_snapshots (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  followers_count integer,
  profile_views integer,
  post_impressions integer,
  engagement_rate numeric,
  connection_count integer,
  posts_published integer DEFAULT 0,
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  source text DEFAULT 'manual'
    CHECK (source IN ('manual', 'linkedin_api', 'estimated')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, snapshot_date)
);

ALTER TABLE public.growth_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own snapshots"
  ON public.growth_snapshots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own snapshots"
  ON public.growth_snapshots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own snapshots"
  ON public.growth_snapshots FOR UPDATE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_growth_snapshots_user_date
  ON public.growth_snapshots(user_id, snapshot_date DESC);

-- ============================================
-- ENGAGEMENT TASKS — daily action items
-- ============================================
CREATE TABLE IF NOT EXISTS public.engagement_tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  task_type text NOT NULL
    CHECK (task_type IN ('comment', 'connect', 'dm', 'engage', 'share', 'create', 'optimize')),
  title text NOT NULL,
  description text,
  target_name text,
  priority text DEFAULT 'medium'
    CHECK (priority IN ('low', 'medium', 'high')),
  completed boolean DEFAULT false,
  completed_at timestamptz,
  due_date date DEFAULT CURRENT_DATE,
  recurring boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.engagement_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tasks"
  ON public.engagement_tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tasks"
  ON public.engagement_tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON public.engagement_tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON public.engagement_tasks FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_engagement_tasks_user_date
  ON public.engagement_tasks(user_id, due_date DESC);

-- ============================================
-- MILESTONES — goal roadmap tracking
-- ============================================
CREATE TABLE IF NOT EXISTS public.milestones (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  target_value integer,
  current_value integer DEFAULT 0,
  metric_type text NOT NULL
    CHECK (metric_type IN ('followers', 'posts', 'engagement_rate', 'impressions', 'connections', 'custom')),
  status text DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed')),
  target_date date,
  completed_at timestamptz,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own milestones"
  ON public.milestones FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own milestones"
  ON public.milestones FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own milestones"
  ON public.milestones FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own milestones"
  ON public.milestones FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_milestones_user
  ON public.milestones(user_id, sort_order);
