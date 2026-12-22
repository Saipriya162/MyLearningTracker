-- My Learning Tracker: Initial Supabase Schema Migration
-- Run this script in the Supabase SQL Editor (Project -> SQL Editor -> New query).
-- Covers all 13 tables from docs/PROJECT.md with foreign keys, constraints,
-- performance indexes, Row Level Security (RLS), and a signup trigger.

begin;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- User profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Study topics
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  category text not null default 'General' check (char_length(trim(category)) between 1 and 60),
  status text not null default 'not_started' check (
    status in ('not_started', 'in_progress', 'completed', 'paused')
  ),
  progress integer not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now()
);

-- Learning paths (roadmaps)
create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '',
  created_at timestamptz not null default now()
);

-- Ordered steps inside a learning path (child of learning_paths)
create table if not exists public.path_steps (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  position integer not null default 0 check (position >= 0),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Daily planner tasks
create table if not exists public.planner_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete set null,
  title text not null check (char_length(trim(title)) between 1 and 160),
  date date not null,
  done boolean not null default false,
  minutes_planned integer not null default 25 check (minutes_planned >= 0),
  created_at timestamptz not null default now()
);

-- Focus timer sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete set null,
  started_at timestamptz not null default now(),
  minutes integer not null check (minutes > 0),
  type text not null default 'focus' check (
    type in ('focus', 'short_break', 'long_break')
  ),
  created_at timestamptz not null default now()
);

-- Learning goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 140),
  target_date date,
  status text not null default 'active' check (
    status in ('active', 'completed', 'paused')
  ),
  created_at timestamptz not null default now()
);

-- Milestones inside a learning goal (child of goals)
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- Virtual learning companion (1-to-1 with profiles)
create table if not exists public.companion (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null default 'Lumi' check (char_length(trim(name)) between 1 and 60),
  species text not null default 'owl' check (
    species in ('owl', 'fox', 'sprout')
  ),
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  mood text not null default 'focused' check (
    mood in ('focused', 'sleepy', 'uninterested', 'needs_rest')
  ),
  coins integer not null default 0 check (coins >= 0),
  last_active timestamptz not null default now()
);

-- Real-life future goals funded by companion coins
create table if not exists public.future_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 100),
  coin_target integer not null check (coin_target > 0),
  coins_saved integer not null default 0 check (coins_saved >= 0),
  created_at timestamptz not null default now()
);

-- Companion coin ledger (positive = earned, negative = spent/allocated)
create table if not exists public.coin_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (char_length(trim(reason)) between 1 and 200),
  created_at timestamptz not null default now()
);

-- Shared achievement catalog (read-only for authenticated users)
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(trim(slug)) between 1 and 80),
  title text not null check (char_length(trim(title)) between 1 and 100),
  description text not null default '',
  icon text not null default 'Award',
  category text not null check (
    category in ('consistency', 'focus', 'milestones', 'companion')
  ),
  tier text,
  target integer check (target is null or target > 0),
  unit text,
  created_at timestamptz not null default now()
);

-- Per-user achievement progress and unlock timestamps
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  unlocked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

create index if not exists idx_topics_user_id on public.topics (user_id);

create index if not exists idx_learning_paths_user_id on public.learning_paths (user_id);
create index if not exists idx_path_steps_path_id_position on public.path_steps (path_id, position);

create index if not exists idx_planner_tasks_user_id_date on public.planner_tasks (user_id, date);
create index if not exists idx_planner_tasks_topic_id on public.planner_tasks (topic_id);

create index if not exists idx_focus_sessions_user_id_started_at on public.focus_sessions (user_id, started_at desc);
create index if not exists idx_focus_sessions_topic_id on public.focus_sessions (topic_id);

create index if not exists idx_goals_user_id on public.goals (user_id);
create index if not exists idx_milestones_goal_id on public.milestones (goal_id);

create index if not exists idx_future_goals_user_id on public.future_goals (user_id);
create index if not exists idx_coin_transactions_user_id_created_at on public.coin_transactions (user_id, created_at desc);

create index if not exists idx_user_achievements_user_id on public.user_achievements (user_id);
create index if not exists idx_user_achievements_achievement_id on public.user_achievements (achievement_id);

-- ============================================================================
-- 3. ROW LEVEL SECURITY (ENABLED ON ALL 13 TABLES)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.learning_paths enable row level security;
alter table public.path_steps enable row level security;
alter table public.planner_tasks enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.goals enable row level security;
alter table public.milestones enable row level security;
alter table public.companion enable row level security;
alter table public.future_goals enable row level security;
alter table public.coin_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

-- ---- profiles (owner id = auth.uid()) ----
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (id = (select auth.uid()));

-- ---- topics ----
create policy "topics_select_own"
  on public.topics for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "topics_insert_own"
  on public.topics for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "topics_update_own"
  on public.topics for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "topics_delete_own"
  on public.topics for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- learning_paths ----
create policy "learning_paths_select_own"
  on public.learning_paths for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "learning_paths_insert_own"
  on public.learning_paths for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "learning_paths_update_own"
  on public.learning_paths for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "learning_paths_delete_own"
  on public.learning_paths for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- path_steps (authorized via parent learning_paths.user_id) ----
create policy "path_steps_select_own"
  on public.path_steps for select
  to authenticated
  using (
    exists (
      select 1
      from public.learning_paths lp
      where lp.id = path_steps.path_id
        and lp.user_id = (select auth.uid())
    )
  );

create policy "path_steps_insert_own"
  on public.path_steps for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.learning_paths lp
      where lp.id = path_steps.path_id
        and lp.user_id = (select auth.uid())
    )
  );

create policy "path_steps_update_own"
  on public.path_steps for update
  to authenticated
  using (
    exists (
      select 1
      from public.learning_paths lp
      where lp.id = path_steps.path_id
        and lp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.learning_paths lp
      where lp.id = path_steps.path_id
        and lp.user_id = (select auth.uid())
    )
  );

create policy "path_steps_delete_own"
  on public.path_steps for delete
  to authenticated
  using (
    exists (
      select 1
      from public.learning_paths lp
      where lp.id = path_steps.path_id
        and lp.user_id = (select auth.uid())
    )
  );

-- ---- planner_tasks (also ensures optional topic_id belongs to caller) ----
create policy "planner_tasks_select_own"
  on public.planner_tasks for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "planner_tasks_insert_own"
  on public.planner_tasks for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      topic_id is null
      or exists (
        select 1
        from public.topics t
        where t.id = planner_tasks.topic_id
          and t.user_id = (select auth.uid())
      )
    )
  );

create policy "planner_tasks_update_own"
  on public.planner_tasks for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      topic_id is null
      or exists (
        select 1
        from public.topics t
        where t.id = planner_tasks.topic_id
          and t.user_id = (select auth.uid())
      )
    )
  );

create policy "planner_tasks_delete_own"
  on public.planner_tasks for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- focus_sessions (also ensures optional topic_id belongs to caller) ----
create policy "focus_sessions_select_own"
  on public.focus_sessions for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "focus_sessions_insert_own"
  on public.focus_sessions for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      topic_id is null
      or exists (
        select 1
        from public.topics t
        where t.id = focus_sessions.topic_id
          and t.user_id = (select auth.uid())
      )
    )
  );

create policy "focus_sessions_update_own"
  on public.focus_sessions for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      topic_id is null
      or exists (
        select 1
        from public.topics t
        where t.id = focus_sessions.topic_id
          and t.user_id = (select auth.uid())
      )
    )
  );

create policy "focus_sessions_delete_own"
  on public.focus_sessions for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- goals ----
create policy "goals_select_own"
  on public.goals for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "goals_insert_own"
  on public.goals for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "goals_update_own"
  on public.goals for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "goals_delete_own"
  on public.goals for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- milestones (authorized via parent goals.user_id) ----
create policy "milestones_select_own"
  on public.milestones for select
  to authenticated
  using (
    exists (
      select 1
      from public.goals g
      where g.id = milestones.goal_id
        and g.user_id = (select auth.uid())
    )
  );

create policy "milestones_insert_own"
  on public.milestones for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.goals g
      where g.id = milestones.goal_id
        and g.user_id = (select auth.uid())
    )
  );

create policy "milestones_update_own"
  on public.milestones for update
  to authenticated
  using (
    exists (
      select 1
      from public.goals g
      where g.id = milestones.goal_id
        and g.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.goals g
      where g.id = milestones.goal_id
        and g.user_id = (select auth.uid())
    )
  );

create policy "milestones_delete_own"
  on public.milestones for delete
  to authenticated
  using (
    exists (
      select 1
      from public.goals g
      where g.id = milestones.goal_id
        and g.user_id = (select auth.uid())
    )
  );

-- ---- companion ----
create policy "companion_select_own"
  on public.companion for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "companion_insert_own"
  on public.companion for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "companion_update_own"
  on public.companion for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "companion_delete_own"
  on public.companion for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- future_goals ----
create policy "future_goals_select_own"
  on public.future_goals for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "future_goals_insert_own"
  on public.future_goals for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "future_goals_update_own"
  on public.future_goals for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "future_goals_delete_own"
  on public.future_goals for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- coin_transactions ----
create policy "coin_transactions_select_own"
  on public.coin_transactions for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "coin_transactions_insert_own"
  on public.coin_transactions for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "coin_transactions_update_own"
  on public.coin_transactions for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "coin_transactions_delete_own"
  on public.coin_transactions for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---- achievements (shared read-only catalog for authenticated users) ----
create policy "achievements_select_authenticated"
  on public.achievements for select
  to authenticated
  using (true);

-- ---- user_achievements ----
create policy "user_achievements_select_own"
  on public.user_achievements for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "user_achievements_insert_own"
  on public.user_achievements for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "user_achievements_update_own"
  on public.user_achievements for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "user_achievements_delete_own"
  on public.user_achievements for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ============================================================================
-- 4. SIGNUP TRIGGER (AUTO-CREATE PROFILE + COMPANION)
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  resolved_display_name text;
begin
  resolved_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Learner'
  );

  insert into public.profiles (id, display_name)
  values (new.id, left(resolved_display_name, 80))
  on conflict (id) do nothing;

  insert into public.companion (user_id, name, species, level, xp, mood, coins)
  values (new.id, 'Lumi', 'owl', 1, 0, 'focused', 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

commit;
