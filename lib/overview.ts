import type {
  FocusSession,
  FutureGoal,
  PlannerTask,
  StreakSummary,
  TodayTaskPreview,
  Topic,
  WeeklyActivityPoint,
} from "@/lib/types"

export const OVERVIEW_TODAY_DATE = "2026-12-18"
export const DAILY_FOCUS_TARGET_MINUTES = 90

const SHORT_WEEKDAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
})

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

function formatIsoDateUtc(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10)
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Sums all focus-type session minutes recorded on the given ISO date (YYYY-MM-DD).
 */
export function getTodayFocusMinutes(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE
): number {
  return sessions.reduce((total, session) => {
    if (session.type !== "focus") return total
    if (session.startedAt.slice(0, 10) !== todayDate) return total
    return total + session.minutes
  }, 0)
}

/**
 * Computes current streak, longest streak, and active days across focus sessions.
 */
export function getStreakSummary(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE
): StreakSummary {
  const activeDates = new Set<string>()
  for (const session of sessions) {
    if (session.type === "focus" && session.minutes > 0) {
      activeDates.add(session.startedAt.slice(0, 10))
    }
  }

  if (activeDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDaysLast30: 0 }
  }

  const todayMs = parseIsoDateUtc(todayDate)
  let currentStreak = 0
  let cursorMs = activeDates.has(todayDate) ? todayMs : todayMs - MS_PER_DAY

  while (activeDates.has(formatIsoDateUtc(cursorMs))) {
    currentStreak += 1
    cursorMs -= MS_PER_DAY
  }

  const sortedDates = Array.from(activeDates).sort()
  let longestStreak = 0
  let runningStreak = 0
  let previousMs: number | null = null

  for (const dateStr of sortedDates) {
    const currentMs = parseIsoDateUtc(dateStr)
    if (previousMs !== null && currentMs - previousMs === MS_PER_DAY) {
      runningStreak += 1
    } else {
      runningStreak = 1
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak
    }
    previousMs = currentMs
  }

  const windowStartMs = todayMs - 29 * MS_PER_DAY
  let activeDaysLast30 = 0
  for (const dateStr of activeDates) {
    const ms = parseIsoDateUtc(dateStr)
    if (ms >= windowStartMs && ms <= todayMs) {
      activeDaysLast30 += 1
    }
  }

  return { currentStreak, longestStreak, activeDaysLast30 }
}

/**
 * Builds an ordered 7-day focus activity series ending on todayDate.
 */
export function getWeeklyFocusSeries(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE,
  days: number = 7
): WeeklyActivityPoint[] {
  const totalsByDate = new Map<string, { minutes: number; count: number }>()

  for (const session of sessions) {
    if (session.type !== "focus") continue
    const dateKey = session.startedAt.slice(0, 10)
    const existing = totalsByDate.get(dateKey) ?? { minutes: 0, count: 0 }
    totalsByDate.set(dateKey, {
      minutes: existing.minutes + session.minutes,
      count: existing.count + 1,
    })
  }

  const todayMs = parseIsoDateUtc(todayDate)
  const points: WeeklyActivityPoint[] = []

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const dayMs = todayMs - offset * MS_PER_DAY
    const isoDate = formatIsoDateUtc(dayMs)
    const entry = totalsByDate.get(isoDate) ?? { minutes: 0, count: 0 }
    points.push({
      date: isoDate,
      dayLabel: SHORT_WEEKDAY_FORMATTER.format(dayMs),
      minutes: entry.minutes,
      sessionsCount: entry.count,
    })
  }

  return points
}

/**
 * Returns today's planner tasks enriched with matching topic metadata.
 */
export function getTodayTasksPreview(
  tasks: PlannerTask[],
  topics: Topic[],
  todayDate: string = OVERVIEW_TODAY_DATE
): TodayTaskPreview[] {
  const topicById = new Map<string, Topic>(
    topics.map((topic) => [topic.id, topic])
  )

  return tasks
    .filter((task) => task.date === todayDate)
    .map((task) => {
      const topic = task.topicId ? topicById.get(task.topicId) : undefined
      return {
        ...task,
        topicTitle: topic?.title ?? null,
        topicCategory: topic?.category ?? null,
      }
    })
}

/**
 * Picks the primary active future goal to preview on the companion card.
 */
export function getPrimaryFutureGoal(
  futureGoals: FutureGoal[]
): FutureGoal | null {
  return futureGoals[0] ?? null
}
