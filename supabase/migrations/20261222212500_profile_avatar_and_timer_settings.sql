-- My Learning Tracker: Profile Avatar & Focus Timer Settings Columns
-- Run this script in the Supabase SQL Editor (Project -> SQL Editor -> New query).
-- Safe to re-run: uses ADD COLUMN IF NOT EXISTS.
-- Existing RLS policies on public.profiles (id = auth.uid()) protect all new columns.

begin;

alter table public.profiles
  add column if not exists avatar_preset_id text check (
    avatar_preset_id is null
    or avatar_preset_id in ('boy-hoodie', 'boy-glasses', 'girl-sweater', 'girl-headphones')
  ),
  add column if not exists avatar_name text check (
    avatar_name is null
    or char_length(trim(avatar_name)) between 1 and 40
  ),
  add column if not exists avatar_finalized boolean not null default false,
  add column if not exists focus_minutes integer not null default 25 check (
    focus_minutes between 1 and 180
  ),
  add column if not exists short_break_minutes integer not null default 5 check (
    short_break_minutes between 1 and 180
  ),
  add column if not exists long_break_minutes integer not null default 20 check (
    long_break_minutes between 1 and 180
  ),
  add column if not exists timer_auto_switch boolean not null default true,
  add column if not exists timer_sound_enabled boolean not null default true;

commit;
