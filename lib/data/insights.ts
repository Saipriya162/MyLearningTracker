import type { InsightsSummary } from "@/lib/types"
import { getLearningInsightsSummary } from "@/lib/insights"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getPlannerTasks } from "@/lib/data/planner"
import { getTopics, type DataResult } from "@/lib/data/topics"

export interface InsightsPageData {
  todayDate: string
  summary: InsightsSummary
}

function getTodayUtcIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Loads focus sessions, topics, and planner tasks, then computes deterministic
 * rule-based recommendations for the Insights page.
 */
export async function getInsightsPageData(): Promise<
  DataResult<InsightsPageData>
> {
  const [sessionsResult, topicsResult, tasksResult] = await Promise.all([
    getFocusSessions(),
    getTopics(),
    getPlannerTasks(),
  ])

  if (
    sessionsResult.code === "unauthenticated" ||
    topicsResult.code === "unauthenticated" ||
    tasksResult.code === "unauthenticated"
  ) {
    return {
      data: null,
      error: "Please sign in to view your learning insights.",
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

  if (tasksResult.error !== null) {
    return {
      data: null,
      error: tasksResult.error,
      code: tasksResult.code,
    }
  }

  // Safe after the data loaders because getCurrentAuthClaims() calls io().
  const todayDate = getTodayUtcIsoDate()
  const summary = getLearningInsightsSummary(
    sessionsResult.data,
    topicsResult.data,
    tasksResult.data,
    todayDate
  )

  return {
    data: { todayDate, summary },
    error: null,
  }
}
