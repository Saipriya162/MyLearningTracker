# My Learning Tracker: Project Brief

## What it is
A responsive learning tracker website (installable as a PWA later)...
A learning tracker where the user plans their learning, focuses with a timer,
and grows a virtual companion that reacts to their consistency and rewards
progress. The companion earns coins that fund the user's real-life future goals.

## Stack
Next.js (App Router) + TypeScript, Tailwind CSS, shadcn/ui, Lucide icons,
Supabase (auth + Postgres), Git/GitHub, Vercel.

## Navigation (sidebar groups)
**Workspace**
- Overview (`/`)
- My Learning (`/learning`)
- Daily Planner (`/planner`)
- Learning Paths (`/paths`)
- Goals & Milestones (`/goals`)

**Insights**
- Analytics (`/analytics`)
- Consistency & Streaks (`/streaks`)
- Learning Insights (`/insights`)

**Personal**
- Achievements (`/achievements`)
- Profile (`/profile`)
- Settings (`/settings`)

## Core features
1. Learning roadmaps (paths with ordered steps and progress)
2. Daily learning planner (tasks per day, tick off, carry over)
3. Focus timer: focus sessions, short breaks, long/sleep break
4. Progress intelligence: progress rings, heatmap, weekly trends
5. Streaks: current streak, longest streak, freeze days
6. Smart recommendations (rule-based first)
7. Dark / light mode

## MAIN FEATURE: Learning Companion
A small avatar for each user with emotional states driven by behavior:
- **Happy**: studied today / on a streak
- **Energized**: streak of 7+ days or a long focus session completed
- **Sleepy**: late-night session, or taking a sleep break
- **Sad**: missed 2+ days
- **Unwell**: missed 5+ days or never taking breaks
- **Celebrating**: milestone or goal reached
The companion is the emotional hook: it reacts, encourages, and never shames.

### Companion growth and economy
- Companion earns **coins** from focus minutes, completed tasks, streaks, milestones.
- Companion has **levels** and XP; its look evolves with level.
- User creates **Future Goals** (e.g. "Buy a laptop", "Get a developer job")
  with a coin target. The companion "builds" it visually (progress scene)
  as coins are saved toward it.
- Shop/wardrobe items can be unlocked with coins (later).

## Design system
- Clean, professional, attention-grabbing but NOT crowded
- Primary: light blue (`#38BDF8` dark / `#0369A1` light); secondary blue accent;
  softened amber for streaks, softened green for success, softened red for errors;
  near-black dark surfaces and clean white/blue-gray light surfaces with CSS variables.
- Rounded cards 14-20px (`rounded-2xl`), consistent spacing scale (4/8/16/24)
- Subtle shadows only; no gradients except small accents
- Beautiful progress rings, GitHub-style heatmap, smooth hover transitions
- Lucide icons only
- Clear type hierarchy: one font (Inter or Geist), 3-4 sizes
- Fully responsive: mobile (bottom nav or sheet sidebar), tablet, desktop

## Data model (Supabase, all tables with RLS on user_id)
- profiles (id, display_name, avatar_url, created_at)
- topics (id, user_id, title, category, status, progress, created_at)
- learning_paths (id, user_id, title, description)
- path_steps (id, path_id, title, position, completed)
- planner_tasks (id, user_id, topic_id, title, date, done, minutes_planned)
- focus_sessions (id, user_id, topic_id, started_at, minutes, type)
- goals (id, user_id, title, target_date, status)
- milestones (id, goal_id, title, done)
- companion (id, user_id, name, species, level, xp, mood, coins, last_active)
- future_goals (id, user_id, title, coin_target, coins_saved)
- coin_transactions (id, user_id, amount, reason, created_at)
- achievements / user_achievements

## Build rules
- One feature at a time, MVP first
- Mock data first (in `lib/mock-data.ts`), Supabase later