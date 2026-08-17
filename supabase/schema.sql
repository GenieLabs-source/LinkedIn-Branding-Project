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
  onboarding_completed boolean default false,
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
