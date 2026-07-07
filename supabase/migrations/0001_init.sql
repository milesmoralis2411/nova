-- =============================================================================
-- Nova AI Website Builder — Initial schema (Phase 1)
-- Tables: profiles, projects, usage_counters, activity_log
-- Includes enums, indexes, Row Level Security policies and an auth trigger.
-- =============================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type public.project_status as enum ('draft', 'generating', 'ready', 'error');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.project_visibility as enum ('private', 'public');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.deployment_status as enum ('queued', 'building', 'ready', 'error', 'canceled');
exception when duplicate_object then null; end $$;

-- Utility: keep updated_at fresh ---------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- profiles — 1:1 with auth.users
-- =============================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- =============================================================================
-- projects
-- =============================================================================
create table if not exists public.projects (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references auth.users(id) on delete cascade,
  name          text not null,
  description   text,
  slug          text not null,
  status        public.project_status not null default 'draft',
  visibility    public.project_visibility not null default 'private',
  template_id   text,
  thumbnail_url text,
  is_favorite   boolean not null default false,
  is_archived   boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists projects_owner_idx on public.projects (owner_id);
create index if not exists projects_owner_updated_idx on public.projects (owner_id, updated_at desc);
create unique index if not exists projects_owner_slug_idx on public.projects (owner_id, slug);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- =============================================================================
-- usage_counters — one row per user per billing period (month)
-- =============================================================================
create table if not exists public.usage_counters (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references auth.users(id) on delete cascade,
  period_start     date not null default date_trunc('month', now())::date,
  ai_messages      integer not null default 0,
  projects_created integer not null default 0,
  tokens_used      bigint  not null default 0,
  updated_at       timestamptz not null default now(),
  unique (owner_id, period_start)
);

create index if not exists usage_owner_period_idx on public.usage_counters (owner_id, period_start);

-- =============================================================================
-- activity_log
-- =============================================================================
create table if not exists public.activity_log (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  type       text not null,
  message    text not null,
  metadata   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_owner_created_idx on public.activity_log (owner_id, created_at desc);

-- =============================================================================
-- Auth trigger — create a profile row whenever a new user signs up
-- =============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles       enable row level security;
alter table public.projects        enable row level security;
alter table public.usage_counters  enable row level security;
alter table public.activity_log    enable row level security;

-- profiles: a user can see and edit only their own profile
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- projects: full CRUD scoped to the owner; public projects are readable by all
drop policy if exists "projects_select_own_or_public" on public.projects;
create policy "projects_select_own_or_public" on public.projects
  for select using (auth.uid() = owner_id or visibility = 'public');

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = owner_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own" on public.projects
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = owner_id);

-- usage_counters: owner-only
drop policy if exists "usage_select_own" on public.usage_counters;
create policy "usage_select_own" on public.usage_counters
  for select using (auth.uid() = owner_id);

drop policy if exists "usage_insert_own" on public.usage_counters;
create policy "usage_insert_own" on public.usage_counters
  for insert with check (auth.uid() = owner_id);

drop policy if exists "usage_update_own" on public.usage_counters;
create policy "usage_update_own" on public.usage_counters
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- activity_log: owner can read and append
drop policy if exists "activity_select_own" on public.activity_log;
create policy "activity_select_own" on public.activity_log
  for select using (auth.uid() = owner_id);

drop policy if exists "activity_insert_own" on public.activity_log;
create policy "activity_insert_own" on public.activity_log
  for insert with check (auth.uid() = owner_id);
