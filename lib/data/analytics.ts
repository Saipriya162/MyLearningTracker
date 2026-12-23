import type {
  ActivityHeatmapData,
  AnalyticsSummary,
  MonthlyActivityPoint,
  StreakSummary,
  TopicHoursPoint,
  WeeklyActivityPoint,
} from "@/lib/types"
import {
  getActivityHeatmap,
  getAnalyticsSummary,
  getHoursPerTopicSeries,
  getMonthlyFocusSeries,
} from "@/lib/analytics"
import { getStreakSummary, getWeeklyFocusSeries } from "@/lib/overview"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getTopics, type DataResult } from "@/lib/data/topics"

export interface StreaksPageData {
  todayDate: string
  streakSummary: StreakSummary
  heatmapData: ActivityHeatmapData
}

export interface AnalyticsPageData {
  todayDate: string
  summary: AnalyticsSummary
  weeklyData: WeeklyActivityPoint[]
  monthlyData: MonthlyActivityPoint[]
  topicHours: TopicHoursPoint[]
  topicsError: string | null
}

function getTodayUtcIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Loads the signed-in user's focus sessions and calculates streak metrics and heatmap data.
 */
export async function getStreaksPageData(): Promise<
  DataResult<StreaksPageData>
> {
  const sessionsResult = await getFocusSessions()
  if (sessionsResult.error !== null) {
    return {
      data: null,
      error: sessionsResult.error,
      code: sessionsResult.code,
    }
  }

  // Safe after getFocusSessions() because getCurrentAuthClaims() calls io().
  const todayDate = getTodayUtcIsoDate()
  const sessions = sessionsResult.data

  return {
    data: {
      todayDate,
      streakSummary: getStreakSummary(sessions, todayDate),
      heatmapData: getActivityHeatmap(sessions, todayDate, 14),
    },
    error: null,
  }
}

/**
 * Loads focus sessions and topics, then calculates summary cards and chart series for Analytics.
 */
export async function getAnalyticsPageData(): Promise<
  DataResult<AnalyticsPageData>
> {
  const [sessionsResult, topicsResult] = await Promise.all([
    getFocusSessions(),
    getTopics(),
  ])

  if (sessionsResult.code === "unauthenticated") {
    return {
      data: null,
      error: sessionsResult.error,
      code: "unauthenticated",
    }
  }

  if (topicsResult.code === "unauthenticated") {
    return {
      data: null,
      error: topicsResult.error,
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

  // Safe after getFocusSessions() because getCurrentAuthClaims() calls io().
  const todayDate = getTodayUtcIsoDate()
  const sessions = sessionsResult.data
  const topicsError = topicsResult.error
  const topicHours =
    topicsResult.data !== null
      ? getHoursPerTopicSeries(sessions, topicsResult.data)
      : []

  return {
    data: {
      todayDate,
      summary: getAnalyticsSummary(sessions),
      weeklyData: getWeeklyFocusSeries(sessions, todayDate, 7),
      monthlyData: getMonthlyFocusSeries(sessions, todayDate, 30),
      topicHours,
      topicsError,
    },
    error: null,
  }
}
