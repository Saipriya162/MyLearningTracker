import type {
  CompanionMood,
  EconomyReward,
  FocusSession,
  LevelProgress,
} from "@/lib/types"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"

const MS_PER_DAY = 24 * 60 * 60 * 1000

export const ECONOMY_RULES = {
  coinsPerFocusMinute: 1,
  xpPerFocusMinute: 2,
  coinsPerCompletedTask: 15,
  xpPerCompletedTask: 30,
  coinsPerStreakDay: 10,
  xpPerStreakDay: 20,
  xpPerLevel: 250,
} as const

/**
 * Calculates coins and XP earned from a completed focus session.
 */
export function calculateFocusReward(minutes: number): EconomyReward {
  const safeMinutes = Math.max(0, Math.floor(minutes))
  return {
    coins: safeMinutes * ECONOMY_RULES.coinsPerFocusMinute,
    xp: safeMinutes * ECONOMY_RULES.xpPerFocusMinute,
  }
}

/**
 * Calculates coins and XP earned from completing a daily planner task.
 */
export function calculateTaskCompletionReward(): EconomyReward {
  return {
    coins: ECONOMY_RULES.coinsPerCompletedTask,
    xp: ECONOMY_RULES.xpPerCompletedTask,
  }
}

/**
 * Calculates coins and XP earned for maintaining a study streak.
 */
export function calculateStreakReward(streakDays: number): EconomyReward {
  const safeDays = Math.max(0, Math.floor(streakDays))
  return {
    coins: safeDays * ECONOMY_RULES.coinsPerStreakDay,
    xp: safeDays * ECONOMY_RULES.xpPerStreakDay,
  }
}

export function getLevelTitle(level: number): string {
  if (level >= 15) return "Grand Master"
  if (level >= 10) return "Master Builder"
  if (level >= 6) return "Steady Scholar"
  if (level >= 3) return "Focused Explorer"
  return "Apprentice"
}

/**
 * Derives level number, title, and XP bar progress from total XP.
 */
export function getLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(totalXp))
  const xpRequired = ECONOMY_RULES.xpPerLevel
  const level = Math.floor(safeXp / xpRequired) + 1
  const xpIntoLevel = safeXp % xpRequired
  const xpToNextLevel = xpRequired - xpIntoLevel
  const percent = Math.min(100, Math.round((xpIntoLevel / xpRequired) * 100))

  return {
    level,
    title: getLevelTitle(level),
    totalXp: safeXp,
    xpIntoLevel,
    xpRequired,
    xpToNextLevel,
    percent,
  }
}

export interface FutureGoalFormValues {
  title: string
  coinTarget: string
}

export interface FutureGoalFormErrors {
  title?: string
  coinTarget?: string
}

export interface FutureGoalValidationResult {
  isValid: boolean
  errors: FutureGoalFormErrors
  sanitized?: {
    title: string
    coinTarget: number
  }
}

/**
 * Validates new Future Goal inputs (title and coin target).
 */
export function validateFutureGoalForm(
  values: FutureGoalFormValues
): FutureGoalValidationResult {
  const errors: FutureGoalFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedTarget = values.coinTarget.trim()

  if (trimmedTitle.length < 2) {
    errors.title = "Goal title must be at least 2 characters."
  } else if (trimmedTitle.length > 60) {
    errors.title = "Goal title must be 60 characters or fewer."
  }

  const parsedTarget = Number(trimmedTarget)
  if (
    trimmedTarget === "" ||
    !Number.isInteger(parsedTarget) ||
    parsedTarget < 50 ||
    parsedTarget > 50000
  ) {
    errors.coinTarget = "Coin target must be a whole number from 50 to 50,000."
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    sanitized: {
      title: trimmedTitle,
      coinTarget: parsedTarget,
    },
  }
}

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
