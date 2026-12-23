import type { Achievement, AchievementCategory } from "@/lib/types"
import {
  computeAchievementActivityMetrics,
  evaluateAchievementProgress,
  sortAchievementsCatalog,
  type AchievementCatalogEntry,
  type StoredUserAchievement,
} from "@/lib/achievements"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getGoalsAndMilestones } from "@/lib/data/goals"
import type { DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const ACHIEVEMENT_COLUMNS =
  "id, slug, title, description, icon, category, tier, target, unit"
const USER_ACHIEVEMENT_COLUMNS = "achievement_id, progress, unlocked_at"

interface AchievementRow {
  id: string
  slug: string
  title: string
  description: string
  icon: string
  category: string
  tier: string | null
  target: number | null
  unit: string | null
}

interface UserAchievementRow {
  achievement_id: string
  progress: number
  unlocked_at: string | null
}

interface UserAchievementUpsertRow {
  user_id: string
  achievement_id: string
  progress: number
  unlocked_at: string | null
}

export interface AchievementsPageData {
  achievements: Achievement[]
  syncWarning: string | null
}

const VALID_CATEGORIES = new Set<AchievementCategory>([
  "consistency",
  "focus",
  "milestones",
  "companion",
])

function toAchievementCategory(value: string): AchievementCategory {
  if (VALID_CATEGORIES.has(value as AchievementCategory)) {
    return value as AchievementCategory
  }
  return "focus"
}

function mapCatalogRow(row: AchievementRow): AchievementCatalogEntry {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    icon: row.icon,
    category: toAchievementCategory(row.category),
    tier: row.tier,
    target: row.target,
    unit: row.unit,
  }
}

function mapUserAchievementRow(
  row: UserAchievementRow
): StoredUserAchievement {
  return {
    achievementId: row.achievement_id,
    progress: row.progress,
    unlockedAt: row.unlocked_at,
  }
}

/**
 * Loads the achievement catalog and user activity, evaluates badge unlocks,
 * and persists new or changed rows in `public.user_achievements`.
 */
export async function getAchievementsPageData(): Promise<
  DataResult<AchievementsPageData>
> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your achievements.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const [catalogResponse, userAchievementsResponse, sessionsResult, goalsResult] =
      await Promise.all([
        supabase.from("achievements").select(ACHIEVEMENT_COLUMNS),
        supabase
          .from("user_achievements")
          .select(USER_ACHIEVEMENT_COLUMNS)
          .eq("user_id", claims.sub),
        getFocusSessions(),
        getGoalsAndMilestones(),
      ])

    if (
      sessionsResult.code === "unauthenticated" ||
      goalsResult.code === "unauthenticated"
    ) {
      return {
        data: null,
        error: "Please sign in to view your achievements.",
        code: "unauthenticated",
      }
    }

    if (catalogResponse.error) {
      return {
        data: null,
        error: "Could not load the achievement catalog right now. Please try again.",
        code: "database_error",
      }
    }

    if (userAchievementsResponse.error) {
      return {
        data: null,
        error: "Could not load your unlocked badges right now. Please try again.",
        code: "database_error",
      }
    }

    if (sessionsResult.error !== null) {
      return {
        data: null,
        error: sessionsResult.error,
        code: sessionsResult.code,
      }
    }

    if (goalsResult.error !== null) {
      return {
        data: null,
        error: goalsResult.error,
        code: goalsResult.code,
      }
    }

    const catalogRows = sortAchievementsCatalog(
      ((catalogResponse.data ?? []) as AchievementRow[]).map(mapCatalogRow)
    )

    if (catalogRows.length === 0) {
      return {
        data: { achievements: [], syncWarning: null },
        error: null,
      }
    }

    const storedByAchievementId = new Map<string, StoredUserAchievement>()
    for (const row of (userAchievementsResponse.data ??
      []) as UserAchievementRow[]) {
      const mapped = mapUserAchievementRow(row)
      storedByAchievementId.set(mapped.achievementId, mapped)
    }

    // Safe after getCurrentAuthClaims() because it calls io().
    const nowIso = new Date().toISOString()
    const todayDate = nowIso.slice(0, 10)
    const metrics = computeAchievementActivityMetrics(
      sessionsResult.data,
      goalsResult.data.milestones,
      todayDate
    )

    const rowsToUpsert: UserAchievementUpsertRow[] = []
    const achievements: Achievement[] = catalogRows.map((entry) => {
      const existing = storedByAchievementId.get(entry.id)
      const evaluated = evaluateAchievementProgress(
        entry,
        existing,
        metrics,
        nowIso
      )

      if (evaluated.shouldPersist) {
        rowsToUpsert.push({
          user_id: claims.sub,
          achievement_id: entry.id,
          progress: evaluated.progress,
          unlocked_at: evaluated.unlockedAt,
        })
      }

      return {
        id: entry.id,
        title: entry.title,
        description: entry.description,
        icon: entry.icon,
        category: entry.category,
        tier: entry.tier ?? undefined,
        progress: evaluated.progress,
        target: entry.target ?? undefined,
        unit: entry.unit ?? undefined,
        unlockedAt: evaluated.unlockedAt,
      }
    })

    let syncWarning: string | null = null
    if (rowsToUpsert.length > 0) {
      const { error: upsertError } = await supabase
        .from("user_achievements")
        .upsert(rowsToUpsert, { onConflict: "user_id,achievement_id" })

      if (upsertError) {
        syncWarning =
          "Your latest badge progress was calculated, but could not be saved right now. Please refresh to try again."
      }
    }

    return {
      data: { achievements, syncWarning },
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}
