import type {
  Companion,
  CompanionMood,
  FutureGoal,
  StreakSummary,
  TodayTaskPreview,
  WeeklyActivityPoint,
} from "@/lib/types"
import {
  getCompanionMood,
  getCompanionMoodInputFromData,
} from "@/lib/companion"
import {
  DAILY_FOCUS_TARGET_MINUTES,
  getPrimaryFutureGoal,
  getStreakSummary,
  getTodayFocusMinutes,
  getTodayTasksPreview,
  getWeeklyFocusSeries,
} from "@/lib/overview"
import { getOrCreateCompanion, getFutureGoals } from "@/lib/data/economy"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getPlannerTasks } from "@/lib/data/planner"
import { getProfileAndSettings } from "@/lib/data/profile"
import { getTopics, type DataResult } from "@/lib/data/topics"

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

function formatOverviewDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  return LONG_DATE_FORMATTER.format(Date.UTC(year, month - 1, day))
}

export interface OverviewPageData {
  todayDate: string
  formattedDate: string
  displayName: string | null
  dailyTargetMinutes: number
  todayMinutes: number
  hasAnyFocusSessions: boolean
  streakSummary: StreakSummary
  weeklySeries: WeeklyActivityPoint[]
  focusError: string | null
  todayTasks: TodayTaskPreview[]
  tasksError: string | null
  companion: Companion | null
  companionMood: CompanionMood
  companionError: string | null
  primaryFutureGoal: FutureGoal | null
  futureGoalsError: string | null
}

/**
 * Loads all data needed by the Overview page (/) in parallel from Supabase,
 * reusing existing query helpers from lib/data/.
 */
export async function getOverviewPageData(): Promise<
  DataResult<OverviewPageData>
> {
  const [
    sessionsResult,
    tasksResult,
    topicsResult,
    companionResult,
    futureGoalsResult,
    profileResult,
  ] = await Promise.all([
    getFocusSessions(),
    getPlannerTasks(),
    getTopics(),
    getOrCreateCompanion(),
    getFutureGoals(),
    getProfileAndSettings(),
  ])

  if (
    sessionsResult.code === "unauthenticated" ||
    tasksResult.code === "unauthenticated" ||
    topicsResult.code === "unauthenticated" ||
    companionResult.code === "unauthenticated" ||
    futureGoalsResult.code === "unauthenticated" ||
    profileResult.code === "unauthenticated"
  ) {
    return {
      data: null,
      error: "Please sign in to view your learning overview.",
      code: "unauthenticated",
    }
  }

  const focusError = sessionsResult.error
  const tasksError = tasksResult.error
  const companionError = companionResult.error
  const futureGoalsError = futureGoalsResult.error

  if (
    focusError !== null &&
    tasksError !== null &&
    companionError !== null
  ) {
    return {
      data: null,
      error:
        "Could not load your overview data right now. Please check your connection and try again.",
      code: "database_error",
    }
  }

  // Safe after the data loaders because getCurrentAuthClaims() calls io().
  const todayDate = new Date().toISOString().slice(0, 10)
  const formattedDate = formatOverviewDate(todayDate)

  const sessions = sessionsResult.data ?? []
  const tasks = tasksResult.data ?? []
  const topics = topicsResult.data ?? []
  const companion = companionResult.data ?? null
  const futureGoals = futureGoalsResult.data ?? []

  const hasAnyFocusSessions = sessions.some(
    (session) => session.type === "focus" && session.minutes > 0
  )
  const todayMinutes =
    focusError === null ? getTodayFocusMinutes(sessions, todayDate) : 0
  const streakSummary =
    focusError === null
      ? getStreakSummary(sessions, todayDate)
      : { currentStreak: 0, longestStreak: 0, activeDaysLast30: 0 }
  const weeklySeries =
    focusError === null ? getWeeklyFocusSeries(sessions, todayDate) : []

  const todayTasks =
    tasksError === null ? getTodayTasksPreview(tasks, topics, todayDate) : []
  const primaryFutureGoal =
    futureGoalsError === null ? getPrimaryFutureGoal(futureGoals) : null

  const companionMood: CompanionMood =
    focusError === null
      ? getCompanionMood(getCompanionMoodInputFromData(sessions, todayDate))
      : companion?.mood ?? "focused"

  const rawDisplayName = profileResult.data?.profile.displayName.trim() ?? ""
  const displayName = rawDisplayName.length > 0 ? rawDisplayName : null

  return {
    data: {
      todayDate,
      formattedDate,
      displayName,
      dailyTargetMinutes: DAILY_FOCUS_TARGET_MINUTES,
      todayMinutes,
      hasAnyFocusSessions,
      streakSummary,
      weeklySeries,
      focusError,
      todayTasks,
      tasksError,
      companion,
      companionMood,
      companionError,
      primaryFutureGoal,
      futureGoalsError,
    },
    error: null,
  }
}
