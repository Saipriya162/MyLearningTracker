import type { PathStep } from "@/lib/types"

export interface PathProgressSummary {
  completedSteps: number
  totalSteps: number
  percent: number
}

export interface LearningPathFormValues {
  title: string
  description: string
}

export interface LearningPathFormErrors {
  title?: string
  description?: string
}

export interface LearningPathValidationResult {
  isValid: boolean
  errors: LearningPathFormErrors
  sanitized?: {
    title: string
    description: string
  }
}

/**
 * Returns steps belonging to a learning path sorted by ascending position.
 */
export function getOrderedPathSteps(
  pathId: string,
  steps: PathStep[]
): PathStep[] {
  return steps
    .filter((step) => step.pathId === pathId)
    .sort((a, b) => a.position - b.position)
}

/**
 * Computes step completion counts and percentage for a learning path.
 */
export function getPathProgress(
  pathId: string,
  steps: PathStep[]
): PathProgressSummary {
  const pathSteps = steps.filter((step) => step.pathId === pathId)
  const totalSteps = pathSteps.length
  const completedSteps = pathSteps.filter((step) => step.completed).length
  const percent =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0

  return { completedSteps, totalSteps, percent }
}

/**
 * Validates learning path title and description fields.
 */
export function validateLearningPathForm(
  values: LearningPathFormValues
): LearningPathValidationResult {
  const errors: LearningPathFormErrors = {}
  const trimmedTitle = values.title.trim()
  const trimmedDescription = values.description.trim()

  if (trimmedTitle.length < 2) {
    errors.title = "Path title must be at least 2 characters."
  } else if (trimmedTitle.length > 80) {
    errors.title = "Path title must be 80 characters or fewer."
  }

  if (trimmedDescription.length < 4) {
    errors.description = "Description must be at least 4 characters."
  } else if (trimmedDescription.length > 200) {
    errors.description = "Description must be 200 characters or fewer."
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors }
  }

  return {
    isValid: true,
    errors: {},
    sanitized: {
      title: trimmedTitle,
      description: trimmedDescription,
    },
  }
}

/**
 * Validates a new step title before adding it to a roadmap.
 */
export function validatePathStepTitle(title: string): string | null {
  const trimmed = title.trim()
  if (trimmed.length < 2) {
    return "Step title must be at least 2 characters."
  }
  if (trimmed.length > 100) {
    return "Step title must be 100 characters or fewer."
  }
  return null
}
