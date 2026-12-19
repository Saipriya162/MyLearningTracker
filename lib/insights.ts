import type {
  FocusSession,
  InsightsSummary,
  LearningInsight,
  PlannerTask,
  Topic,
} from "@/lib/types"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"

const MS_PER_DAY = 24 * 60 * 60 * 1000

type TimeWindowId = "morning" | "afternoon" | "evening" | "late_night"

const TIME_WINDOW_LABELS: Record<TimeWindowId, string> = {
  morning: "Morning (5am–12pm)",
  afternoon: "Afternoon (12pm–5pm)",
  evening: "Evening (5pm–10pm)",
  late_night: "Late Night (10pm–5am)",
}

function getTimeWindowId(isoTimestamp: string): TimeWindowId {
  const hour = new Date(isoTimestamp).getUTCHours()
  if (hour >= 5 && hour < 12) return "morning"
  if (hour >= 12 && hour < 17) return "afternoon"
  if (hour >= 17 && hour < 22) return "evening"
  return "late_night"
}

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

/**
 * Generates deterministic, rule-based study insights from focus sessions, topics, and tasks.
 */
export function getLearningInsightsSummary(
  sessions: FocusSession[],
  topics: Topic[],
  tasks: PlannerTask[],
  todayDate: string = OVERVIEW_TODAY_DATE
): InsightsSummary {
  const focusSessions = sessions.filter(
    (session) => session.type === "focus" && session.minutes > 0
  )
  const breakSessions = sessions.filter(
    (session) =>
      (session.type === "short_break" || session.type === "long_break") &&
      session.minutes > 0
  )

  // Rule 1: Best study time window
  const minutesByWindow: Record<TimeWindowId, number> = {
    morning: 0,
    afternoon: 0,
    evening: 0,
    late_night: 0,
  }

  for (const session of focusSessions) {
    const windowId = getTimeWindowId(session.startedAt)
    minutesByWindow[windowId] += session.minutes
  }

  let bestWindowId: TimeWindowId = "morning"
  let bestWindowMinutes = 0
  for (const [id, minutes] of Object.entries(minutesByWindow) as Array<
    [TimeWindowId, number]
  >) {
    if (minutes > bestWindowMinutes) {
      bestWindowMinutes = minutes
      bestWindowId = id
    }
  }

  const bestStudyWindow =
    bestWindowMinutes > 0 ? TIME_WINDOW_LABELS[bestWindowId] : "Not enough data"

  // Rule 2: Neglected topics (not completed, and >= 7 days since last focus or never studied)
  const lastStudyByTopic = new Map<string, string>()
  for (const session of focusSessions) {
    if (!session.topicId) continue
    const sessionDate = session.startedAt.slice(0, 10)
    const prev = lastStudyByTopic.get(session.topicId)
    if (!prev || sessionDate > prev) {
      lastStudyByTopic.set(session.topicId, sessionDate)
    }
  }

  const todayMs = parseIsoDateUtc(todayDate)
  const neglectedTopics: Array<{ topic: Topic; daysAgo: number | null }> = []

  for (const topic of topics) {
    if (topic.status === "completed") continue
    const lastDate = lastStudyByTopic.get(topic.id)
    if (!lastDate) {
      neglectedTopics.push({ topic, daysAgo: null })
      continue
    }
    const daysAgo = Math.round(
      (todayMs - parseIsoDateUtc(lastDate)) / MS_PER_DAY
    )
    if (daysAgo >= 7) {
      neglectedTopics.push({ topic, daysAgo })
    }
  }

  const insights: LearningInsight[] = []

  if (bestWindowMinutes > 0) {
    insights.push({
      id: "insight-best-window",
      category: "schedule",
      title: `Your peak study window is ${bestStudyWindow}`,
      description: `You logged ${bestWindowMinutes} focus minutes in this time window. Scheduling challenging topics here can help you finish faster with less friction.`,
      metricLabel: `${bestWindowMinutes}m peak focus`,
      actionLabel: "Plan in this slot",
      actionHref: "/planner",
    })
  }

  if (neglectedTopics.length > 0) {
    const topNeglected = neglectedTopics[0]
    const gapText =
      topNeglected.daysAgo === null
        ? "has no focus sessions logged yet"
        : `hasn't been studied in ${topNeglected.daysAgo} days`

    insights.push({
      id: "insight-neglected-topic",
      category: "topics",
      title: `Revisit "${topNeglected.topic.title}"`,
      description: `This ${topNeglected.topic.category} topic ${gapText}. A short 25-minute review block keeps it fresh without overwhelming your day.`,
      metricLabel: `${neglectedTopics.length} neglected ${neglectedTopics.length === 1 ? "topic" : "topics"}`,
      actionLabel: "Review topics",
      actionHref: "/learning",
    })
  } else if (topics.length > 0) {
    insights.push({
      id: "insight-topics-balanced",
      category: "topics",
      title: "All active topics are getting attention",
      description:
        "Every active subject has recent focus time within the past week. Keep rotating topics steadily.",
      metricLabel: "Balanced",
      actionLabel: "View topics",
      actionHref: "/learning",
    })
  }

  // Rule 3: Break balance
  if (focusSessions.length >= 4) {
    const breakRatio = breakSessions.length / focusSessions.length
    if (breakRatio < 0.25) {
      insights.push({
        id: "insight-more-breaks",
        category: "habits",
        title: "Add short breaks between focus blocks",
        description: `You completed ${focusSessions.length} focus sessions with ${breakSessions.length} logged breaks. Adding a 5-minute Short break protects energy and recall.`,
        metricLabel: `${breakSessions.length} breaks logged`,
        actionLabel: "Open Focus Timer",
        actionHref: "/planner",
      })
    } else {
      insights.push({
        id: "insight-healthy-breaks",
        category: "habits",
        title: "Healthy focus-to-break rhythm",
        description: `You paired ${focusSessions.length} focus blocks with ${breakSessions.length} restorative breaks, keeping burnout risk low.`,
        metricLabel: `${breakSessions.length} breaks logged`,
        actionLabel: "Adjust timer",
        actionHref: "/settings",
      })
    }
  }

  // Rule 4: Streak & carry-over check
  const streakSummary = getStreakSummary(sessions, todayDate)
  const pendingTodayTasks = tasks.filter(
    (task) => task.date === todayDate && !task.done
  )

  if (streakSummary.currentStreak >= 7) {
    insights.push({
      id: "insight-streak-momentum",
      category: "consistency",
      title: `${streakSummary.currentStreak}-day streak momentum`,
      description:
        pendingTodayTasks.length > 0
          ? `You still have ${pendingTodayTasks.length} open tasks planned for today. Knocking out the shortest one keeps your streak effortless.`
          : "You've maintained remarkable consistency over the last two weeks. Consider locking in your next milestone on Goals.",
      metricLabel: `${streakSummary.currentStreak}d streak`,
      actionLabel: pendingTodayTasks.length > 0 ? "Finish today's plan" : "View streaks",
      actionHref: pendingTodayTasks.length > 0 ? "/planner" : "/streaks",
    })
  }

  return {
    bestStudyWindow,
    bestWindowMinutes,
    neglectedTopicsCount: neglectedTopics.length,
    breakSessionsCount: breakSessions.length,
    insights,
  }
}
