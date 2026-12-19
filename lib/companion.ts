import type { CompanionMood, FocusSession } from "@/lib/types"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"

const MS_PER_DAY = 24 * 60 * 60 * 1000

export interface CompanionMoodInput {
  daysSinceLastStudy: number
  currentStreak: number
  longestFocusSessionTodayMinutes?: number
  hourOfDay?: number
  isSleepBreakActive?: boolean
  neverTakesBreaks?: boolean
  milestoneOrGoalReached?: boolean
}

export interface CompanionMoodCopy {
  label: string
  badgeClassName: string
  message: string
  comebackTask?: {
    title: string
    minutes: number
  }
}

export const COMPANION_MOOD_COPY: Record<CompanionMood, CompanionMoodCopy> = {
  focused: {
    label: "Focused",
    badgeClassName: "border-primary/40 bg-primary/10 text-primary",
    message:
      "You're locked into a steady rhythm—keep going one calm study block at a time.",
  },
  sleepy: {
    label: "Sleepy",
    badgeClassName: "border-primary/30 bg-muted text-muted-foreground",
    message:
      "Winding down for the night or taking a sleep break? Recharging helps everything stick.",
  },
  uninterested: {
    label: "Uninterested",
    badgeClassName:
      "border-streak/40 bg-streak/15 text-streak-foreground dark:text-streak",
    message:
      "Feeling low on motivation? No pressure at all—ease back in with a quick 10-minute session.",
    comebackTask: {
      title: "Quick 10-min comeback review",
      minutes: 10,
    },
  },
  needs_rest: {
    label: "Needs rest",
    badgeClassName: "border-destructive/30 bg-destructive/10 text-destructive",
    message:
      "Taking breaks and starting small both count. Rest up and jump back in whenever you're ready.",
  },
}

/**
 * Maps learner study activity to one of the 4 avatar moods:
 * focused, sleepy, uninterested, or needs_rest.
 */
export function getCompanionMood(input: CompanionMoodInput): CompanionMood {
  if (input.daysSinceLastStudy >= 5 || input.neverTakesBreaks) {
    return "needs_rest"
  }

  if (input.daysSinceLastStudy >= 2) {
    return "uninterested"
  }

  const isLateNight =
    input.hourOfDay !== undefined &&
    (input.hourOfDay >= 22 || input.hourOfDay < 5)

  if (input.isSleepBreakActive || isLateNight) {
    return "sleepy"
  }

  return "focused"
}

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

/**
 * Derives CompanionMoodInput from focus sessions anchored to a reference ISO date.
 */
export function getCompanionMoodInputFromData(
  sessions: FocusSession[],
  todayDate: string = OVERVIEW_TODAY_DATE,
  options?: {
    hourOfDay?: number
    isSleepBreakActive?: boolean
    milestoneOrGoalReached?: boolean
  }
): CompanionMoodInput {
  const streakSummary = getStreakSummary(sessions, todayDate)
  const focusSessions = sessions.filter(
    (session) => session.type === "focus" && session.minutes > 0
  )
  const breakSessions = sessions.filter(
    (session) =>
      (session.type === "short_break" || session.type === "long_break") &&
      session.minutes > 0
  )

  let latestFocusDate: string | null = null
  let longestTodayMinutes = 0

  for (const session of focusSessions) {
    const sessionDate = session.startedAt.slice(0, 10)
    if (latestFocusDate === null || sessionDate > latestFocusDate) {
      latestFocusDate = sessionDate
    }
    if (sessionDate === todayDate && session.minutes > longestTodayMinutes) {
      longestTodayMinutes = session.minutes
    }
  }

  const daysSinceLastStudy =
    latestFocusDate === null
      ? 99
      : Math.max(
          0,
          Math.round(
            (parseIsoDateUtc(todayDate) - parseIsoDateUtc(latestFocusDate)) /
              MS_PER_DAY
          )
        )

  const neverTakesBreaks =
    focusSessions.length >= 5 && breakSessions.length === 0

  return {
    daysSinceLastStudy,
    currentStreak: streakSummary.currentStreak,
    longestFocusSessionTodayMinutes: longestTodayMinutes,
    hourOfDay: options?.hourOfDay,
    isSleepBreakActive: options?.isSleepBreakActive,
    neverTakesBreaks,
    milestoneOrGoalReached: options?.milestoneOrGoalReached,
  }
}
