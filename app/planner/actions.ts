"use server"

import { revalidatePath } from "next/cache"
import type { PlannerTask } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import {
  createPlannerTask,
  deletePlannerTask,
  setPlannerTaskDone,
  updatePlannerTask,
} from "@/lib/data/planner"
import {
  validatePlannerTaskForm,
  type SanitizedTaskInput,
} from "@/lib/planner"

function getFirstValidationError(errors: {
  title?: string
  date?: string
  minutesPlanned?: string
}): string {
  return (
    errors.title ??
    errors.date ??
    errors.minutesPlanned ??
    "Please check your task details and try again."
  )
}

/**
 * Server Action that validates and inserts a new planner task for the signed-in user.
 */
export async function createPlannerTaskAction(
  input: SanitizedTaskInput
): Promise<DataResult<PlannerTask>> {
  const validation = validatePlannerTaskForm({
    title: input.title,
    topicId: input.topicId ?? "",
    date: input.date,
    minutesPlanned: String(input.minutesPlanned),
  })

  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error: getFirstValidationError(validation.errors),
      code: "database_error",
    }
  }

  const result = await createPlannerTask(validation.sanitized)
  if (!result.error) {
    revalidatePath("/planner")
  }
  return result
}

/**
 * Server Action that validates and updates an existing planner task for the signed-in user.
 */
export async function updatePlannerTaskAction(
  taskId: string,
  input: SanitizedTaskInput
): Promise<DataResult<PlannerTask>> {
  if (!taskId.trim()) {
    return {
      data: null,
      error: "Invalid task ID.",
      code: "database_error",
    }
  }

  const validation = validatePlannerTaskForm({
    title: input.title,
    topicId: input.topicId ?? "",
    date: input.date,
    minutesPlanned: String(input.minutesPlanned),
  })

  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error: getFirstValidationError(validation.errors),
      code: "database_error",
    }
  }

  const result = await updatePlannerTask(taskId, validation.sanitized)
  if (!result.error) {
    revalidatePath("/planner")
  }
  return result
}

/**
 * Server Action that toggles a planner task's done flag for the signed-in user.
 */
export async function togglePlannerTaskDoneAction(
  taskId: string,
  done: boolean
): Promise<DataResult<PlannerTask>> {
  if (!taskId.trim()) {
    return {
      data: null,
      error: "Invalid task ID.",
      code: "database_error",
    }
  }

  const result = await setPlannerTaskDone(taskId, done)
  if (!result.error) {
    revalidatePath("/planner")
  }
  return result
}

/**
 * Server Action that deletes a planner task for the signed-in user.
 */
export async function deletePlannerTaskAction(
  taskId: string
): Promise<DataResult<{ id: string }>> {
  if (!taskId.trim()) {
    return {
      data: null,
      error: "Invalid task ID.",
      code: "database_error",
    }
  }

  const result = await deletePlannerTask(taskId)
  if (!result.error) {
    revalidatePath("/planner")
  }
  return result
}
