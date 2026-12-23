"use server"

import { revalidatePath } from "next/cache"
import type { Goal, Milestone } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import {
  createGoal,
  createMilestone,
  deleteGoal,
  deleteMilestone,
  setMilestoneDone,
  updateGoal,
  type GoalInput,
} from "@/lib/data/goals"
import { validateGoalForm, validateMilestoneTitle } from "@/lib/goals"

export async function createGoalAction(
  input: GoalInput
): Promise<DataResult<Goal>> {
  const validation = validateGoalForm(input)
  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error:
        validation.errors.title ??
        validation.errors.targetDate ??
        "Please check your goal details and try again.",
      code: "database_error",
    }
  }

  const result = await createGoal(validation.sanitized)
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}

export async function updateGoalAction(
  goalId: string,
  input: GoalInput
): Promise<DataResult<Goal>> {
  if (!goalId.trim()) {
    return { data: null, error: "Invalid goal ID.", code: "database_error" }
  }

  const validation = validateGoalForm(input)
  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error:
        validation.errors.title ??
        validation.errors.targetDate ??
        "Please check your goal details and try again.",
      code: "database_error",
    }
  }

  const result = await updateGoal(goalId, validation.sanitized)
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}

export async function deleteGoalAction(
  goalId: string
): Promise<DataResult<{ id: string }>> {
  if (!goalId.trim()) {
    return { data: null, error: "Invalid goal ID.", code: "database_error" }
  }

  const result = await deleteGoal(goalId)
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}

export async function createMilestoneAction(
  goalId: string,
  title: string
): Promise<DataResult<Milestone>> {
  if (!goalId.trim()) {
    return { data: null, error: "Invalid goal ID.", code: "database_error" }
  }

  const error = validateMilestoneTitle(title)
  if (error) {
    return { data: null, error, code: "database_error" }
  }

  const result = await createMilestone(goalId, title.trim())
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}

export async function toggleMilestoneAction(
  milestoneId: string,
  done: boolean
): Promise<DataResult<Milestone>> {
  if (!milestoneId.trim()) {
    return { data: null, error: "Invalid milestone ID.", code: "database_error" }
  }

  const result = await setMilestoneDone(milestoneId, done)
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}

export async function deleteMilestoneAction(
  milestoneId: string
): Promise<DataResult<{ id: string }>> {
  if (!milestoneId.trim()) {
    return { data: null, error: "Invalid milestone ID.", code: "database_error" }
  }

  const result = await deleteMilestone(milestoneId)
  if (!result.error) {
    revalidatePath("/goals")
  }
  return result
}
