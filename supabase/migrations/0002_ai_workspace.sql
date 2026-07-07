-- =============================================================================
-- Nova AI Website Builder — AI workspace schema (Phase 2)
-- Tables: project_files, project_versions, messages
-- Adds the code-generation & chat data model with RLS.
-- =============================================================================

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type public.message_role as enum ('user', 'assistant', 'system');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.message_status as enum ('pending', 'streaming', 'complete', 'error');
exception when duplicate_object then null; end $$;

-- =============================================================================
-- project_files — the current file tree for a project (one row per path)
-- =============================================================================
create table if not exists public.project_files (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id   uuid not null references auth.users(id) on delete cascade,
  path       text not null,
  content    text not null default '',
  language   text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, path)
);

create index if not exists project_files_project_idx on public.project_files (project_id);

drop trigger if exists project_files_set_updated_at on public.project_files;
create trigger project_files_set_updated_at
  before update on public.project_files
  for each row execute function public.set_updated_at();

-- =============================================================================
-- project_versions — an immutable snapshot after each AI generation
-- =============================================================================
create table if not exists public.project_versions (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  owner_id     uuid not null references auth.users(id) on delete cascade,
  version      integer not null,
  label        text,
  summary      text,
  prompt       text,
  -- Full snapshot of files at this version: [{ path, content, language }]
  snapshot     jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now(),
  unique (project_id, version)
);

create index if not exists project_versions_project_idx
  on public.project_versions (project_id, version desc);

-- =============================================================================
-- messages — chat history per project
-- =============================================================================
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id   uuid not null references auth.users(id) on delete cascade,
  role       public.message_role not null,
  content    text not null default '',
  status     public.message_status not null default 'complete',
  model      text,
  version_id uuid references public.project_versions(id) on delete set null,
  metadata   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists messages_project_created_idx
  on public.messages (project_id, created_at asc);

-- =============================================================================
-- Row Level Security — everything scoped to the owner
-- =============================================================================
alter table public.project_files    enable row level security;
alter table public.project_versions enable row level security;
alter table public.messages         enable row level security;

drop policy if exists "project_files_all_own" on public.project_files;
create policy "project_files_all_own" on public.project_files
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "project_versions_all_own" on public.project_versions;
create policy "project_versions_all_own" on public.project_versions
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "messages_all_own" on public.messages;
create policy "messages_all_own" on public.messages
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
