import type { GoalStatus, Milestone } from "@/lib/types"

export interface GoalStatusMeta {
  label: string
  badgeClassName: string
}

export const GOAL_STATUS_ORDER: GoalStatus[] = [
  "active",
  "completed",
  "paused",
]

export const GOAL_STATUS_META: Record<GoalStatus, GoalStatusMeta> = {
  active: {
    label: "Active",
    badgeClassName: "bg-primary/10 text-primary",
  },
  completed: {
    label: "Completed",
    badgeClassName: "bg-accent/15 text-accent",
  },
  paused: {
    label: "Paused",
    badgeClassName: "bg-streak/15 text-streak-foreground dark:text-streak",
  },
}

export type GoalFilterValue = "all" | GoalStatus

export interface GoalProgressSummary {
  completedMilestones: number
  totalMilestones: number
  percent: number
}

export interface GoalFormValues {
  title: string
  targetDate: string
  status: GoalStatus
}

export interface GoalFormErrors {
  title?: string
  targetDate?: string
}

export interface GoalValidationResult {
  isValid: boolean
  errors: GoalFormErrors
  sanitized?: {
    title: string
    targetDate: string
    status: GoalStatus
  }
}

const TARGET_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function parseIsoDateUtc(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number)
  return Date.UTC(year, month - 1, day)
}

function formatIsoDateUtc(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10)
}

/**
 * Formats an ISO YYYY-MM-DD target date in a deterministic UTC format.
 */
export function formatTargetDate(dateIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return dateIso
  }
  return TARGET_DATE_FMT.format(parseIsoDateUtc(dateIso))
}

/**
 * Computes milestone completion counts and percentage for a learning goal.
 */
export function getGoalProgress(
  goalId: string,
  milestones: Milestone[]
): GoalProgressSummary {
  const goalMilestones = milestones.filter(
    (milestone) => milestone.goalId === goalId
  )
  const totalMilestones = goalMilestones.length
  const completedMilestones = goalMilestones.filter(
    (milestone) => milestone.done
  ).length
  const percent =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0

  return { completedMilestones, totalMilestones, percent }
}

/**
 * Validates learning goal form inputs (title, target date, and status).
 */
export function validateGoalForm(
  values: GoalFormValues
): GoalValidationResult {
  const errors: GoalFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedDate = values.targetDate.trim()

  if (trimmedTitle.length < 2) {
    errors.title = "Goal title must be at least 2 characters."
  } else if (trimmedTitle.length > 80) {
    errors.title = "Goal title must be 80 characters or fewer."
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
    errors.targetDate = "Please choose a valid target date."
  } else {
    const parsedMs = parseIsoDateUtc(trimmedDate)
    if (Number.isNaN(parsedMs) || formatIsoDateUtc(parsedMs) !== trimmedDate) {
      errors.targetDate = "Please choose a valid calendar date."
    }
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    sanitized: {
      title: trimmedTitle,
      targetDate: trimmedDate,
      status: values.status,
    },
  }
}

/**
 * Validates a milestone title before adding it to a goal.
 */
export function validateMilestoneTitle(title: string): string | null {
  const trimmed = title.trim()
  if (trimmed.length < 2) {
    return "Milestone title must be at least 2 characters."
  }
  if (trimmed.length > 100) {
    return "Milestone title must be 100 characters or fewer."
  }
  return null
}
