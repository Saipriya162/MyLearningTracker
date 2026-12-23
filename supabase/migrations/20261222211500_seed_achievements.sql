-- My Learning Tracker: Seed Shared Achievement Catalog
-- Run this script in the Supabase SQL Editor (Project -> SQL Editor -> New query).
-- Safe to re-run: matches rows by unique slug and updates display fields without
-- affecting any user_achievements unlock timestamps.

begin;

insert into public.achievements (slug, title, description, icon, category, tier, target, unit)
values
  (
    'first-spark',
    'First Spark',
    'Complete your very first 25-minute focus session.',
    'Sparkles',
    'focus',
    'Starter',
    1,
    'session'
  ),
  (
    'week-of-wonder',
    'Week of Wonder',
    'Maintain a 7-day study streak without missing a day.',
    'Flame',
    'consistency',
    '7 Days',
    7,
    'days'
  ),
  (
    'monthly-rhythm',
    'Monthly Rhythm',
    'Complete a full 30-day study streak in a month.',
    'CalendarCheck2',
    'consistency',
    '30 Days',
    30,
    'days'
  ),
  (
    'year-legend-365',
    '365-Day Year Legend',
    'Stay consistent across 365 days in a year.',
    'Trophy',
    'consistency',
    '365 Days',
    365,
    'days'
  ),
  (
    'milestone-builder',
    'Milestone Builder',
    'Complete learning goal milestones on your roadmap.',
    'Target',
    'milestones',
    'Milestone',
    3,
    'milestones'
  ),
  (
    'deep-focus-century',
    'Deep Focus Century',
    'Complete 100 focused study blocks across your topics.',
    'Zap',
    'focus',
    '100 Blocks',
    100,
    'blocks'
  )
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  category = excluded.category,
  tier = excluded.tier,
  target = excluded.target,
  unit = excluded.unit;

commit;
