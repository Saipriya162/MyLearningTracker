import type {
  AchievementCategory,
  FocusSession,
  Milestone,
} from "@/lib/types"
import { getStreakSummary } from "@/lib/overview"

export const ACHIEVEMENT_SLUG_ORDER = [
  "first-spark",
  "week-of-wonder",
  "monthly-rhythm",
  "year-legend-365",
  "milestone-builder",
  "deep-focus-century",
] as const

export interface AchievementCatalogEntry {
  id: string
  slug: string
  title: string
  description: string
  icon: string
  category: AchievementCategory
  tier: string | null
  target: number | null
  unit: string | null
}

export interface StoredUserAchievement {
  achievementId: string
  progress: number
  unlockedAt: string | null
}

export interface AchievementActivityMetrics {
  longestStreak: number
  focusSessionsCount: number
  focus25MinSessionsCount: number
  completedMilestonesCount: number
}

export interface EvaluatedAchievement {
  progress: number
  unlockedAt: string | null
  shouldPersist: boolean
}

const SLUG_ORDER_INDEX = new Map<string, number>(
  ACHIEVEMENT_SLUG_ORDER.map((slug, index) => [slug, index])
)

/**
 * Calculates the real activity metrics used to evaluate badge progress and unlocks.
 */
export function computeAchievementActivityMetrics(
  sessions: FocusSession[],
  milestones: Milestone[],
  todayDate: string
): AchievementActivityMetrics {
  const streakSummary = getStreakSummary(sessions, todayDate)
  let focusSessionsCount = 0
  let focus25MinSessionsCount = 0

  for (const session of sessions) {
    if (session.type !== "focus" || session.minutes <= 0) continue
    focusSessionsCount += 1
    if (session.minutes >= 25) {
      focus25MinSessionsCount += 1
    }
  }

  let completedMilestonesCount = 0
  for (const milestone of milestones) {
    if (milestone.done) {
      completedMilestonesCount += 1
    }
  }

  return {
    longestStreak: streakSummary.longestStreak,
    focusSessionsCount,
    focus25MinSessionsCount,
    completedMilestonesCount,
  }
}

/**
 * Maps an achievement catalog slug to its raw progress counter, or null if unsupported.
 */
export function getRawProgressForSlug(
  slug: string,
  metrics: AchievementActivityMetrics
): number | null {
  switch (slug) {
    case "first-spark":
      return metrics.focus25MinSessionsCount
    case "week-of-wonder":
    case "monthly-rhythm":
    case "year-legend-365":
      return metrics.longestStreak
    case "milestone-builder":
      return metrics.completedMilestonesCount
    case "deep-focus-century":
      return metrics.focusSessionsCount
    default:
      return null
  }
}

/**
 * Evaluates a user's progress and unlock state for one catalog achievement.
 * Existing unlock timestamps are preserved permanently once earned.
 */
export function evaluateAchievementProgress(
  catalog: AchievementCatalogEntry,
  existing: StoredUserAchievement | undefined,
  metrics: AchievementActivityMetrics,
  nowIso: string
): EvaluatedAchievement {
  const rawProgress = getRawProgressForSlug(catalog.slug, metrics)
  if (rawProgress === null) {
    return {
      progress: existing?.progress ?? 0,
      unlockedAt: existing?.unlockedAt ?? null,
      shouldPersist: false,
    }
  }

  const target = catalog.target
  const hasPositiveTarget = target !== null && target > 0
  const cappedProgress = hasPositiveTarget
    ? Math.min(rawProgress, target)
    : Math.max(0, rawProgress)

  if (existing && existing.unlockedAt !== null) {
    const keptProgress = hasPositiveTarget
      ? Math.max(existing.progress, target)
      : Math.max(existing.progress, cappedProgress)

    return {
      progress: keptProgress,
      unlockedAt: existing.unlockedAt,
      shouldPersist: existing.progress !== keptProgress,
    }
  }

  const newlyUnlocked = hasPositiveTarget && rawProgress >= target
  const nextUnlockedAt = newlyUnlocked ? nowIso : null
  const shouldPersist =
    !existing ||
    existing.progress !== cappedProgress ||
    existing.unlockedAt !== nextUnlockedAt

  return {
    progress: cappedProgress,
    unlockedAt: nextUnlockedAt,
    shouldPersist,
  }
}

/**
 * Orders catalog badges to match the curated medal order, placing any extras alphabetically.
 */
export function sortAchievementsCatalog(
  entries: AchievementCatalogEntry[]
): AchievementCatalogEntry[] {
  return [...entries].sort((a, b) => {
    const indexA = SLUG_ORDER_INDEX.get(a.slug)
    const indexB = SLUG_ORDER_INDEX.get(b.slug)

    if (indexA !== undefined && indexB !== undefined) return indexA - indexB
    if (indexA !== undefined) return -1
    if (indexB !== undefined) return 1
    return a.title.localeCompare(b.title)
  })
}
