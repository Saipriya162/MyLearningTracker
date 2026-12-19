import type { TopicStatus } from "@/lib/types"

export interface TopicStatusMeta {
  label: string
  badgeClassName: string
  ringClassName: string
}

export const TOPIC_STATUS_ORDER: TopicStatus[] = [
  "in_progress",
  "completed",
  "not_started",
  "paused",
]

export const TOPIC_STATUS_META: Record<TopicStatus, TopicStatusMeta> = {
  in_progress: {
    label: "In Progress",
    badgeClassName: "bg-primary/10 text-primary",
    ringClassName: "stroke-primary",
  },
  completed: {
    label: "Completed",
    badgeClassName: "bg-accent/15 text-accent",
    ringClassName: "stroke-accent",
  },
  paused: {
    label: "Paused",
    badgeClassName: "bg-streak/15 text-streak-foreground dark:text-streak",
    ringClassName: "stroke-streak",
  },
  not_started: {
    label: "Not Started",
    badgeClassName: "bg-muted text-muted-foreground",
    ringClassName: "stroke-muted-foreground",
  },
}

export type TopicFilterValue = "all" | TopicStatus

export interface TopicFormValues {
  title: string
  category: string
  status: TopicStatus
  progress: string
}

export interface TopicFormErrors {
  title?: string
  category?: string
  progress?: string
}

export interface SanitizedTopicInput {
  title: string
  category: string
  status: TopicStatus
  progress: number
}

export interface TopicValidationResult {
  isValid: boolean
  errors: TopicFormErrors
  sanitized?: SanitizedTopicInput
}

/**
 * Validates and normalizes topic form inputs before saving to state.
 */
export function validateTopicForm(
  values: TopicFormValues
): TopicValidationResult {
  const errors: TopicFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedCategory = values.category.trim()
  const trimmedProgress = values.progress.trim()

  if (trimmedTitle.length < 2) {
    errors.title = "Title must be at least 2 characters."
  } else if (trimmedTitle.length > 80) {
    errors.title = "Title must be 80 characters or fewer."
  }

  if (trimmedCategory.length < 2) {
    errors.category = "Category must be at least 2 characters."
  } else if (trimmedCategory.length > 40) {
    errors.category = "Category must be 40 characters or fewer."
  }

  const parsedProgress = Number(trimmedProgress)
  if (
    trimmedProgress === "" ||
    !Number.isInteger(parsedProgress) ||
    parsedProgress < 0 ||
    parsedProgress > 100
  ) {
    errors.progress = "Progress must be a whole number from 0 to 100."
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    sanitized: {
      title: trimmedTitle,
      category: trimmedCategory,
      status: values.status,
      progress: parsedProgress,
    },
  }
}
