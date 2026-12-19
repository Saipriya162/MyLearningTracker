import type { FocusSessionType, FocusTimerDurations } from "@/lib/types"

export const DEFAULT_TIMER_DURATIONS: FocusTimerDurations = {
  focus: 25,
  short_break: 5,
  long_break: 20,
}

export const TIMER_MODE_ORDER: FocusSessionType[] = [
  "focus",
  "short_break",
  "long_break",
]

export interface TimerModeMeta {
  label: string
  shortLabel: string
  description: string
  ringClassName: string
  badgeClassName: string
}

export const TIMER_MODE_META: Record<FocusSessionType, TimerModeMeta> = {
  focus: {
    label: "Focus",
    shortLabel: "Focus",
    description: "Deep work block",
    ringClassName: "stroke-primary",
    badgeClassName: "bg-primary/10 text-primary",
  },
  short_break: {
    label: "Short break",
    shortLabel: "Short",
    description: "Quick 5-min reset",
    ringClassName: "stroke-accent",
    badgeClassName: "bg-accent/15 text-accent",
  },
  long_break: {
    label: "Sleep / Long break",
    shortLabel: "Sleep",
    description: "Restorative break",
    ringClassName: "stroke-streak",
    badgeClassName: "bg-streak/15 text-streak-foreground dark:text-streak",
  },
}

export interface DurationFormValues {
  focus: string
  short_break: string
  long_break: string
}

export interface DurationFormErrors {
  focus?: string
  short_break?: string
  long_break?: string
}

export interface DurationValidationResult {
  isValid: boolean
  errors: DurationFormErrors
  durations?: FocusTimerDurations
}

const DURATION_LIMITS: Record<
  FocusSessionType,
  { min: number; max: number; label: string }
> = {
  focus: { min: 1, max: 180, label: "Focus" },
  short_break: { min: 1, max: 60, label: "Short break" },
  long_break: { min: 1, max: 90, label: "Sleep / Long break" },
}

/**
 * Formats a non-negative number of seconds as MM:SS.
 */
export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

/**
 * Computes the next timer mode after a completed session.
 */
export function getNextTimerMode(
  completedMode: FocusSessionType,
  nextCompletedFocusCount: number
): FocusSessionType {
  if (completedMode === "focus") {
    return nextCompletedFocusCount > 0 && nextCompletedFocusCount % 4 === 0
      ? "long_break"
      : "short_break"
  }
  return "focus"
}

/**
 * Validates configurable minute inputs for all three timer modes.
 */
export function validateTimerDurations(
  values: DurationFormValues
): DurationValidationResult {
  const errors: DurationFormErrors = {}
  const parsed: Partial<FocusTimerDurations> = {}

  for (const mode of TIMER_MODE_ORDER) {
    const raw = values[mode].trim()
    const num = Number(raw)
    const { min, max, label } = DURATION_LIMITS[mode]

    if (raw === "" || !Number.isInteger(num) || num < min || num > max) {
      errors[mode] = `${label} must be a whole number from ${min} to ${max} min.`
    } else {
      parsed[mode] = num
    }
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    durations: {
      focus: parsed.focus ?? DEFAULT_TIMER_DURATIONS.focus,
      short_break: parsed.short_break ?? DEFAULT_TIMER_DURATIONS.short_break,
      long_break: parsed.long_break ?? DEFAULT_TIMER_DURATIONS.long_break,
    },
  }
}
