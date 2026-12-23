# Database Schema (`public`)

My Learning Tracker uses Supabase (PostgreSQL) with **Row Level Security (RLS)** enabled on every table so each user can only access their own records.

The migration files live at:
- `supabase/migrations/20261222012300_initial_schema.sql`
- `supabase/migrations/20261222211500_seed_achievements.sql` *(seeds the 6 shared badges in `public.achievements`)*
- `supabase/migrations/20261222212500_profile_avatar_and_timer_settings.sql` *(adds avatar choice and Focus Timer preferences columns to `public.profiles`)*

## How to Apply the Migrations

1. Open your project in the **Supabase Dashboard**.
2. Go to **SQL Editor** → **New query**.
3. Copy the entire contents of `supabase/migrations/20261222012300_initial_schema.sql` and paste it into the editor.
4. Click **Run**. The script is wrapped in a transaction (`begin; ... commit;`), so either everything applies cleanly or nothing is partially created.
5. Verify under **Table Editor** that all 13 tables appear and each shows the **RLS enabled** badge.
6. Run a **New query** with the contents of `supabase/migrations/20261222211500_seed_achievements.sql` to populate the 6 badge rows in `public.achievements`. It is safe to re-run and will not reset any user's `user_achievements` unlock timestamps.
7. Run a **New query** with the contents of `supabase/migrations/20261222212500_profile_avatar_and_timer_settings.sql` to add avatar and timer preference columns to `public.profiles`. It is safe to re-run.

*(If you already signed up a test account before running the migration, the signup trigger only fires for new signups. For any existing test user, either create a new account or manually insert a matching row into `public.profiles` and `public.companion`.)*

---

## Entity-Relationship Overview

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1"
  PROFILES ||--|| COMPANION : "has one"
  PROFILES ||--o{ TOPICS : owns
  PROFILES ||--o{ LEARNING_PATHS : owns
  LEARNING_PATHS ||--o{ PATH_STEPS : contains
  PROFILES ||--o{ PLANNER_TASKS : owns
  TOPICS |o--o{ PLANNER_TASKS : tags
  PROFILES ||--o{ FOCUS_SESSIONS : logs
  TOPICS |o--o{ FOCUS_SESSIONS : tracks
  PROFILES ||--o{ GOALS : owns
  GOALS ||--o{ MILESTONES : contains
  PROFILES ||--o{ FUTURE_GOALS : saves_for
  PROFILES ||--o{ COIN_TRANSACTIONS : ledger
  PROFILES ||--o{ USER_ACHIEVEMENTS : earns
  ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : defines
```

---

## Tables

### 1. `public.profiles`
Stores public user details linked 1-to-1 with `auth.users`.

| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, FK → `auth.users(id)` `ON DELETE CASCADE` | Same UUID as the user's Supabase Auth ID |
| `display_name` | `text` | `NOT NULL`, length `1..80` | Filled automatically on signup |
| `avatar_url` | `text` | nullable | Optional profile image URL |
| `avatar_preset_id` | `text` | nullable, CHECK: `'boy-hoodie'`, `'boy-glasses'`, `'girl-sweater'`, `'girl-headphones'` | Chosen companion/user avatar preset |
| `avatar_name` | `text` | nullable, length `1..40` | Optional custom avatar name |
| `avatar_finalized` | `boolean` | `NOT NULL DEFAULT false` | Permanent one-time avatar lock flag |
| `focus_minutes` | `integer` | `NOT NULL DEFAULT 25`, CHECK: `1..180` | Focus block duration preference |
| `short_break_minutes` | `integer` | `NOT NULL DEFAULT 5`, CHECK: `1..180` | Short break duration preference |
| `long_break_minutes` | `integer` | `NOT NULL DEFAULT 20`, CHECK: `1..180` | Long/sleep break duration preference |
| `timer_auto_switch` | `boolean` | `NOT NULL DEFAULT true` | Auto-advance timer modes |
| `timer_sound_enabled` | `boolean` | `NOT NULL DEFAULT true` | Play chime on timer completion |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Account creation time |

### 2. `public.topics`
Study subjects tracked by the learner.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..120` |
| `category` | `text` | `NOT NULL DEFAULT 'General'`, length `1..60` |
| `status` | `text` | `NOT NULL DEFAULT 'not_started'`, CHECK: `'not_started'`, `'in_progress'`, `'completed'`, `'paused'` |
| `progress` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `0..100` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 3. `public.learning_paths`
Structured learning roadmaps owned by a user.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..120` |
| `description` | `text` | `NOT NULL DEFAULT ''` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 4. `public.path_steps`
Ordered steps inside a `learning_paths` roadmap (child table).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `path_id` | `uuid` | `NOT NULL`, FK → `learning_paths(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..160` |
| `position` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `>= 0` |
| `completed` | `boolean` | `NOT NULL DEFAULT false` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 5. `public.planner_tasks`
Daily study tasks, optionally linked to a `topics` row.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `topic_id` | `uuid` | nullable, FK → `topics(id)` `ON DELETE SET NULL` |
| `title` | `text` | `NOT NULL`, length `1..160` |
| `date` | `date` | `NOT NULL` |
| `done` | `boolean` | `NOT NULL DEFAULT false` |
| `minutes_planned` | `integer` | `NOT NULL DEFAULT 25`, CHECK: `>= 0` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 6. `public.focus_sessions`
Completed focus blocks and breaks powering streaks, analytics, and heatmaps.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `topic_id` | `uuid` | nullable, FK → `topics(id)` `ON DELETE SET NULL` |
| `started_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `minutes` | `integer` | `NOT NULL`, CHECK: `> 0` |
| `type` | `text` | `NOT NULL DEFAULT 'focus'`, CHECK: `'focus'`, `'short_break'`, `'long_break'` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 7. `public.goals`
High-level learning goals.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..140` |
| `target_date` | `date` | nullable |
| `status` | `text` | `NOT NULL DEFAULT 'active'`, CHECK: `'active'`, `'completed'`, `'paused'` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 8. `public.milestones`
Checklist milestones inside a `goals` record (child table).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `goal_id` | `uuid` | `NOT NULL`, FK → `goals(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..160` |
| `done` | `boolean` | `NOT NULL DEFAULT false` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 9. `public.companion`
The user's virtual learning companion (1-to-1 with `profiles`).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL UNIQUE`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `name` | `text` | `NOT NULL DEFAULT 'Lumi'`, length `1..60` |
| `species` | `text` | `NOT NULL DEFAULT 'owl'`, CHECK: `'owl'`, `'fox'`, `'sprout'` |
| `level` | `integer` | `NOT NULL DEFAULT 1`, CHECK: `>= 1` |
| `xp` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `>= 0` |
| `mood` | `text` | `NOT NULL DEFAULT 'focused'`, CHECK: `'focused'`, `'sleepy'`, `'uninterested'`, `'needs_rest'` |
| `coins` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `>= 0` |
| `last_active` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 10. `public.future_goals`
Real-life goals the learner funds with coins earned by their companion.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `title` | `text` | `NOT NULL`, length `1..100` |
| `coin_target` | `integer` | `NOT NULL`, CHECK: `> 0` |
| `coins_saved` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `>= 0` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 11. `public.coin_transactions`
Audit log of companion coins earned (positive) and spent/saved (negative).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `amount` | `integer` | `NOT NULL`, CHECK: `<> 0` |
| `reason` | `text` | `NOT NULL`, length `1..200` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 12. `public.achievements`
Shared badge catalog (not user-specific; managed via migrations or admin role).

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE`, length `1..80` |
| `title` | `text` | `NOT NULL`, length `1..100` |
| `description` | `text` | `NOT NULL DEFAULT ''` |
| `icon` | `text` | `NOT NULL DEFAULT 'Award'` |
| `category` | `text` | `NOT NULL`, CHECK: `'consistency'`, `'focus'`, `'milestones'`, `'companion'` |
| `tier` | `text` | nullable |
| `target` | `integer` | nullable, CHECK: `IS NULL OR target > 0` |
| `unit` | `text` | nullable |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 13. `public.user_achievements`
Links each user to their progress and unlock timestamps for catalog achievements.

| Column | Type | Constraints / Default |
| --- | --- | --- |
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE CASCADE` |
| `achievement_id` | `uuid` | `NOT NULL`, FK → `achievements(id)` `ON DELETE CASCADE` |
| `progress` | `integer` | `NOT NULL DEFAULT 0`, CHECK: `>= 0` |
| `unlocked_at` | `timestamptz` | nullable (`null` means locked) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| — | — | `UNIQUE (user_id, achievement_id)` |

---

## Row Level Security (RLS) Summary

All 13 tables have RLS enabled and policies restricted to the `authenticated` role using `(select auth.uid())` so Postgres evaluates the user ID once per query.

| Table(s) | Operations Allowed | Rule |
| --- | --- | --- |
| `profiles` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | `id = (select auth.uid())` |
| `topics`, `learning_paths`, `goals`, `companion`, `future_goals`, `coin_transactions`, `user_achievements` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | `user_id = (select auth.uid())` |
| `planner_tasks`, `focus_sessions` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | `user_id = (select auth.uid())` **and** if `topic_id` is set, that topic must belong to `(select auth.uid())` |
| `path_steps` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | Parent `learning_paths.user_id = (select auth.uid())` |
| `milestones` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | Parent `goals.user_id = (select auth.uid())` |
| `achievements` | `SELECT` only | Readable by all authenticated users (`using (true)`). Writes require admin/service role. |

---

## Signup Trigger

- **Function:** `public.handle_new_user()` (`SECURITY DEFINER`, `SET search_path = ''`)
- **Trigger:** `on_auth_user_created` (`AFTER INSERT ON auth.users`)
- **What it does:** Whenever a user signs up, Postgres automatically inserts:
  1. A `public.profiles` row using `raw_user_meta_data ->> 'display_name'` (set by `app/auth/actions.ts`), falling back to the email prefix before `@` or `'Learner'`.
  2. A starter `public.companion` row (`name = 'Lumi'`, `species = 'owl'`, `level = 1`, `xp = 0`, `mood = 'focused'`, `coins = 0`).
- Uses `on conflict ... do nothing` so retries never throw duplicate-key errors.

---

## Indexes

Every foreign key and `user_id` column is indexed, plus composite indexes for the app's main queries:
- `idx_planner_tasks_user_id_date` (`user_id`, `date`)
- `idx_focus_sessions_user_id_started_at` (`user_id`, `started_at desc`)
- `idx_path_steps_path_id_position` (`path_id`, `position`)
- `idx_coin_transactions_user_id_created_at` (`user_id`, `created_at desc`)
