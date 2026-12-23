import type {
  AvatarPresetId,
  FocusTimerSettings,
  UserAvatarConfig,
  UserProfile,
} from "@/lib/types"
import { getAnalyticsSummary } from "@/lib/analytics"
import { AVATAR_PRESET_IDS } from "@/lib/avatar"
import { DEFAULT_TIMER_DURATIONS } from "@/lib/focus-timer"
import { getStreakSummary } from "@/lib/overview"
import { getAchievementsPageData } from "@/lib/data/achievements"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getTopics, type DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const PROFILE_COLUMNS =
  "id, display_name, avatar_preset_id, avatar_name, avatar_finalized, focus_minutes, short_break_minutes, long_break_minutes, timer_auto_switch, timer_sound_enabled"

interface ProfileRow {
  id: string
  display_name: string
  avatar_preset_id: string | null
  avatar_name: string | null
  avatar_finalized: boolean
  focus_minutes: number
  short_break_minutes: number
  long_break_minutes: number
  timer_auto_switch: boolean
  timer_sound_enabled: boolean
}

export interface ProfileAndSettingsData {
  profile: UserProfile
  timerSettings: FocusTimerSettings
}

export interface FinalizeProfileAvatarInput {
  displayName: string
  presetId: AvatarPresetId
  avatarName: string
}

export interface ProfilePageStats {
  totalFocusHours: number
  currentStreak: number
  completedTopics: number
  unlockedAchievements: number
  totalAchievements: number
}

const VALID_PRESET_IDS = new Set<string>(AVATAR_PRESET_IDS)

function mapAvatarConfig(row: ProfileRow): UserAvatarConfig | null {
  if (
    !row.avatar_finalized ||
    !row.avatar_preset_id ||
    !VALID_PRESET_IDS.has(row.avatar_preset_id)
  ) {
    return null
  }

  return {
    presetId: row.avatar_preset_id as AvatarPresetId,
    avatarName: row.avatar_name?.trim() || row.display_name,
    finalized: true,
  }
}

function clampDurationMinutes(value: number, fallback: number): number {
  if (!Number.isInteger(value) || value < 1 || value > 180) {
    return fallback
  }
  return value
}

function mapProfileRow(
  row: ProfileRow,
  email: string
): ProfileAndSettingsData {
  return {
    profile: {
      id: row.id,
      displayName: row.display_name,
      email,
      avatarConfig: mapAvatarConfig(row),
    },
    timerSettings: {
      durations: {
        focus: clampDurationMinutes(
          row.focus_minutes,
          DEFAULT_TIMER_DURATIONS.focus
        ),
        short_break: clampDurationMinutes(
          row.short_break_minutes,
          DEFAULT_TIMER_DURATIONS.short_break
        ),
        long_break: clampDurationMinutes(
          row.long_break_minutes,
          DEFAULT_TIMER_DURATIONS.long_break
        ),
      },
      autoSwitch: row.timer_auto_switch,
      soundEnabled: row.timer_sound_enabled,
    },
  }
}

/**
 * Fetches the signed-in user's profile, avatar lock state, and Focus Timer settings.
 */
export async function getProfileAndSettings(): Promise<
  DataResult<ProfileAndSettingsData>
> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your profile.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("profiles")
      .select(PROFILE_COLUMNS)
      .eq("id", claims.sub)
      .maybeSingle()

    if (error) {
      return {
        data: null,
        error:
          "Could not load your profile and preferences. Make sure the latest profile SQL migration has been run.",
        code: "database_error",
      }
    }

    if (!data) {
      return {
        data: null,
        error:
          "Your profile record was not found. If this account was created before the initial SQL migration, create a matching row in public.profiles.",
        code: "database_error",
      }
    }

    return {
      data: mapProfileRow(data as ProfileRow, claims.email ?? ""),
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

/**
 * Saves display name and permanently locks the chosen avatar preset in `public.profiles`.
 * Refuses to overwrite if the avatar is already finalized.
 */
export async function finalizeProfileAvatarInDb(
  input: FinalizeProfileAvatarInput
): Promise<DataResult<ProfileAndSettingsData>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Your session has expired. Please sign in again.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data: updated, error: updateError } = await supabase
      .from("profiles")
      .update({
        display_name: input.displayName,
        avatar_preset_id: input.presetId,
        avatar_name: input.avatarName,
        avatar_finalized: true,
      })
      .eq("id", claims.sub)
      .eq("avatar_finalized", false)
      .select(PROFILE_COLUMNS)
      .maybeSingle()

    if (updateError) {
      return {
        data: null,
        error: "Could not save your avatar choice right now. Please try again.",
        code: "database_error",
      }
    }

    if (!updated) {
      const existing = await getProfileAndSettings()
      if (existing.data?.profile.avatarConfig?.finalized) {
        return {
          data: existing.data,
          error: null,
        }
      }
      return {
        data: null,
        error: "Could not lock your avatar because your profile was not found.",
        code: "database_error",
      }
    }

    return {
      data: mapProfileRow(updated as ProfileRow, claims.email ?? ""),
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

/**
 * Persists Focus Timer durations and completion preferences to `public.profiles`.
 */
export async function updateTimerSettingsInDb(
  settings: FocusTimerSettings
): Promise<DataResult<FocusTimerSettings>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Your session has expired. Please sign in again.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("profiles")
      .update({
        focus_minutes: settings.durations.focus,
        short_break_minutes: settings.durations.short_break,
        long_break_minutes: settings.durations.long_break,
        timer_auto_switch: settings.autoSwitch,
        timer_sound_enabled: settings.soundEnabled,
      })
      .eq("id", claims.sub)
      .select(PROFILE_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not save your timer preferences right now. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapProfileRow(data as ProfileRow, claims.email ?? "").timerSettings,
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

/**
 * Loads summary stats for the Profile page from real Supabase focus sessions, topics, and badges.
 */
export async function getProfilePageStats(): Promise<
  DataResult<ProfilePageStats>
> {
  const [sessionsResult, topicsResult, achievementsResult] = await Promise.all([
    getFocusSessions(),
    getTopics(),
    getAchievementsPageData(),
  ])

  if (
    sessionsResult.code === "unauthenticated" ||
    topicsResult.code === "unauthenticated" ||
    achievementsResult.code === "unauthenticated"
  ) {
    return {
      data: null,
      error: "Please sign in to view your profile stats.",
      code: "unauthenticated",
    }
  }

  if (sessionsResult.error !== null) {
    return {
      data: null,
      error: sessionsResult.error,
      code: sessionsResult.code,
    }
  }

  if (topicsResult.error !== null) {
    return {
      data: null,
      error: topicsResult.error,
      code: topicsResult.code,
    }
  }

  if (achievementsResult.error !== null) {
    return {
      data: null,
      error: achievementsResult.error,
      code: achievementsResult.code,
    }
  }

  // Safe after the data loaders because getCurrentAuthClaims() calls io().
  const todayDate = new Date().toISOString().slice(0, 10)
  const analyticsSummary = getAnalyticsSummary(sessionsResult.data)
  const streakSummary = getStreakSummary(sessionsResult.data, todayDate)
  const completedTopics = topicsResult.data.filter(
    (topic) => topic.status === "completed"
  ).length
  const achievements = achievementsResult.data.achievements
  const unlockedAchievements = achievements.filter(
    (achievement) => achievement.unlockedAt !== null
  ).length

  return {
    data: {
      totalFocusHours: analyticsSummary.totalHours,
      currentStreak: streakSummary.currentStreak,
      completedTopics,
      unlockedAchievements,
      totalAchievements: achievements.length,
    },
    error: null,
  }
}
