import type { PlannerTask } from "@/lib/types"

export const PLANNER_TODAY_DATE = "2026-12-18"

const MS_PER_DAY = 24 * 60 * 60 * 1000

const SHORT_WEEKDAY_FMT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
})

const MONTH_DAY_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

const FULL_DAY_FMT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

export interface WeekDayInfo {
  date: string
  weekdayShort: string
  dayNumber: string
  isToday: boolean
  totalTasks: number
  completedTasks: number
}

export interface DailyPlanSummary {
  totalTasks: number
  completedTasks: number
  totalMinutes: number
  completedMinutes: number
}

export interface TaskFormValues {
  title: string
  topicId: string
  date: string
  minutesPlanned: string
}

export interface TaskFormErrors {
  title?: string
  date?: string
  minutesPlanned?: string
}

export interface SanitizedTaskInput {
  title: string
  topicId: string | null
  date: string
  minutesPlanned: number
}

export interface TaskValidationResult {
  isValid: boolean
  errors: TaskFormErrors
  sanitized?: SanitizedTaskInput
}

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

function formatIsoDateUtc(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10)
}

/**
 * Returns the Monday (YYYY-MM-DD) of the week containing the given ISO date.
 */
export function getWeekStartIso(dateIso: string): string {
  const utcMs = parseIsoDateUtc(dateIso)
  const dayOfWeek = new Date(utcMs).getUTCDay()
  const daysSinceMonday = (dayOfWeek + 6) % 7
  return formatIsoDateUtc(utcMs - daysSinceMonday * MS_PER_DAY)
}

/**
 * Shifts an ISO date by a given number of weeks.
 */
export function shiftWeekIso(weekStartIso: string, deltaWeeks: number): string {
  const utcMs = parseIsoDateUtc(weekStartIso)
  return formatIsoDateUtc(utcMs + deltaWeeks * 7 * MS_PER_DAY)
}

/**
 * Builds 7 consecutive day metadata entries starting from weekStartIso.
 */
export function getWeekDays(
  weekStartIso: string,
  tasks: PlannerTask[],
  todayIso: string = PLANNER_TODAY_DATE
): WeekDayInfo[] {
  const countsByDate = new Map<string, { total: number; done: number }>()
  for (const task of tasks) {
    const entry = countsByDate.get(task.date) ?? { total: 0, done: 0 }
    countsByDate.set(task.date, {
      total: entry.total + 1,
      done: entry.done + (task.done ? 1 : 0),
    })
  }

  const startMs = parseIsoDateUtc(weekStartIso)
  const days: WeekDayInfo[] = []

  for (let offset = 0; offset < 7; offset += 1) {
    const dayMs = startMs + offset * MS_PER_DAY
    const iso = formatIsoDateUtc(dayMs)
    const counts = countsByDate.get(iso) ?? { total: 0, done: 0 }
    days.push({
      date: iso,
      weekdayShort: SHORT_WEEKDAY_FMT.format(dayMs),
      dayNumber: String(new Date(dayMs).getUTCDate()),
      isToday: iso === todayIso,
      totalTasks: counts.total,
      completedTasks: counts.done,
    })
  }

  return days
}

/**
 * Formats a selected ISO date into a readable heading such as "Friday, Dec 18".
 */
export function formatSelectedDayHeading(dateIso: string): string {
  return FULL_DAY_FMT.format(parseIsoDateUtc(dateIso))
}

/**
 * Formats a 7-day week range label such as "Dec 14 - Dec 20, 2026".
 */
export function formatWeekRangeLabel(weekStartIso: string): string {
  const startMs = parseIsoDateUtc(weekStartIso)
  const endMs = startMs + 6 * MS_PER_DAY
  const year = new Date(endMs).getUTCFullYear()
  return `${MONTH_DAY_FMT.format(startMs)} – ${MONTH_DAY_FMT.format(endMs)}, ${year}`
}

/**
 * Computes completion counts and minutes for a single day's task list.
 */
export function getDailyPlanSummary(tasks: PlannerTask[]): DailyPlanSummary {
  return tasks.reduce<DailyPlanSummary>(
    (acc, task) => ({
      totalTasks: acc.totalTasks + 1,
      completedTasks: acc.completedTasks + (task.done ? 1 : 0),
      totalMinutes: acc.totalMinutes + task.minutesPlanned,
      completedMinutes:
        acc.completedMinutes + (task.done ? task.minutesPlanned : 0),
    }),
    { totalTasks: 0, completedTasks: 0, totalMinutes: 0, completedMinutes: 0 }
  )
}

/**
 * Validates and normalizes planner task form inputs.
 */
export function validatePlannerTaskForm(
  values: TaskFormValues
): TaskValidationResult {
  const errors: TaskFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedDate = values.date.trim()
  const trimmedMinutes = values.minutesPlanned.trim()

  if (trimmedTitle.length < 2) {
    errors.title = "Task title must be at least 2 characters."
  } else if (trimmedTitle.length > 100) {
    errors.title = "Task title must be 100 characters or fewer."
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
    errors.date = "Please choose a valid date."
  } else {
    const parsedMs = parseIsoDateUtc(trimmedDate)
    if (Number.isNaN(parsedMs) || formatIsoDateUtc(parsedMs) !== trimmedDate) {
      errors.date = "Please choose a valid calendar date."
    }
  }

  const parsedMinutes = Number(trimmedMinutes)
  if (
    trimmedMinutes === "" ||
    !Number.isInteger(parsedMinutes) ||
    parsedMinutes < 5 ||
    parsedMinutes > 480
  ) {
    errors.minutesPlanned = "Planned minutes must be between 5 and 480."
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    sanitized: {
      title: trimmedTitle,
      topicId: values.topicId ? values.topicId : null,
      date: trimmedDate,
      minutesPlanned: parsedMinutes,
    },
  }
}
