import type {
  ActivityHeatmapData,
  AnalyticsSummary,
  FocusSession,
  HeatmapCell,
  HeatmapIntensity,
  HeatmapWeek,
  MonthlyActivityPoint,
  Topic,
  TopicHoursPoint,
} from "@/lib/types"
import { OVERVIEW_TODAY_DATE } from "@/lib/overview"

const MS_PER_DAY = 24 * 60 * 60 * 1000

const FULL_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const SHORT_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

const SHORT_MONTH_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
})

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

function formatIsoDateUtc(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10)
}

function getIntensityForMinutes(minutes: number): HeatmapIntensity {
  if (minutes <= 0) return 0
  if (minutes < 30) return 1
  if (minutes < 50) return 2
  if (minutes < 70) return 3
  return 4
}

function aggregateDailyFocus(
  sessions: FocusSession[]
): Map<string, { minutes: number; count: number }> {
  const totalsByDate = new Map<string, { minutes: number; count: number }>()

  for (const session of sessions) {
    if (session.type !== "focus" || session.minutes <= 0) continue
    const dateKey = session.startedAt.slice(0, 10)
    const existing = totalsByDate.get(dateKey) ?? { minutes: 0, count: 0 }
    totalsByDate.set(dateKey, {
      minutes: existing.minutes + session.minutes,
      count: existing.count + 1,
    })
  }

  return totalsByDate
}

/**
 * Builds a GitHub-style Sunday-Saturday activity heatmap grid spanning `weeksCount` weeks.
 */
export function getActivityHeatmap(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE,
  weeksCount: number = 14
): ActivityHeatmapData {
  const totalsByDate = aggregateDailyFocus(sessions)
  const todayMs = parseIsoDateUtc(todayDate)
  const todayDayOfWeek = new Date(todayMs).getUTCDay() // 0 (Sun) .. 6 (Sat)
  const currentWeekSundayMs = todayMs - todayDayOfWeek * MS_PER_DAY
  const startSundayMs =
    currentWeekSundayMs - (weeksCount - 1) * 7 * MS_PER_DAY

  const weeks: HeatmapWeek[] = []
  let lastLabeledMonth: number | null = null
  let totalMinutes = 0
  let activeDays = 0

  for (let w = 0; w < weeksCount; w += 1) {
    const weekStartMs = startSundayMs + w * 7 * MS_PER_DAY
    const weekMonth = new Date(weekStartMs).getUTCMonth()
    const monthLabel =
      lastLabeledMonth !== weekMonth ? SHORT_MONTH_FMT.format(weekStartMs) : null
    lastLabeledMonth = weekMonth

    const days: HeatmapCell[] = []
    for (let d = 0; d < 7; d += 1) {
      const dayMs = weekStartMs + d * MS_PER_DAY
      const iso = formatIsoDateUtc(dayMs)
      const isFuture = dayMs > todayMs
      const entry = !isFuture
        ? (totalsByDate.get(iso) ?? { minutes: 0, count: 0 })
        : { minutes: 0, count: 0 }

      if (!isFuture && entry.minutes > 0) {
        totalMinutes += entry.minutes
        activeDays += 1
      }

      days.push({
        date: iso,
        formattedDate: FULL_DATE_FMT.format(dayMs),
        minutes: entry.minutes,
        sessionsCount: entry.count,
        intensity: getIntensityForMinutes(entry.minutes),
        isFuture,
      })
    }

    weeks.push({
      weekStartDate: formatIsoDateUtc(weekStartMs),
      monthLabel,
      days,
    })
  }

  return { weeks, totalMinutes, activeDays }
}

/**
 * Builds an ordered 30-day focus series for the monthly Recharts view.
 */
export function getMonthlyFocusSeries(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE,
  days: number = 30
): MonthlyActivityPoint[] {
  const totalsByDate = aggregateDailyFocus(sessions)
  const todayMs = parseIsoDateUtc(todayDate)
  const points: MonthlyActivityPoint[] = []

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const dayMs = todayMs - offset * MS_PER_DAY
    const iso = formatIsoDateUtc(dayMs)
    const entry = totalsByDate.get(iso) ?? { minutes: 0, count: 0 }

    points.push({
      date: iso,
      label: SHORT_DATE_FMT.format(dayMs),
      minutes: entry.minutes,
      hours: Math.round((entry.minutes / 60) * 10) / 10,
      sessionsCount: entry.count,
    })
  }

  return points
}

/**
 * Aggregates focus time into hours per topic, sorted from most to least studied.
 */
export function getHoursPerTopicSeries(
  sessions: FocusSession[],
  topics: Topic[]
): TopicHoursPoint[] {
  const topicById = new Map<string, Topic>(
    topics.map((topic) => [topic.id, topic])
  )
  const minutesByTopic = new Map<string, number>()
  let totalMinutes = 0

  for (const session of sessions) {
    if (session.type !== "focus" || session.minutes <= 0) continue
    const key = session.topicId ?? "general"
    minutesByTopic.set(key, (minutesByTopic.get(key) ?? 0) + session.minutes)
    totalMinutes += session.minutes
  }

  const points: TopicHoursPoint[] = []
  for (const [topicId, minutes] of minutesByTopic.entries()) {
    const topic = topicById.get(topicId)
    points.push({
      topicId,
      topicTitle: topic?.title ?? "General Study",
      category: topic?.category ?? "General",
      minutes,
      hours: Math.round((minutes / 60) * 10) / 10,
      percent: totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0,
    })
  }

  return points.sort((a, b) => b.minutes - a.minutes)
}

/**
 * Computes overall focus summary metrics from focus sessions.
 */
export function getAnalyticsSummary(sessions: FocusSession[]): AnalyticsSummary {
  const focusSessions = sessions.filter(
    (session) => session.type === "focus" && session.minutes > 0
  )
  const totalMinutes = focusSessions.reduce(
    (sum, session) => sum + session.minutes,
    0
  )
  const totalSessions = focusSessions.length
  const activeDates = new Set(
    focusSessions.map((session) => session.startedAt.slice(0, 10))
  )

  return {
    totalMinutes,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    totalSessions,
    averageSessionMinutes:
      totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0,
    activeDays: activeDates.size,
  }
}
