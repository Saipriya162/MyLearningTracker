"use server"

import { revalidatePath } from "next/cache"
import type { LearningPath, PathStep } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import {
  createLearningPath,
  createPathStep,
  deleteLearningPath,
  deletePathStep,
  reorderPathSteps,
  setPathStepCompleted,
  updateLearningPath,
  type LearningPathInput,
} from "@/lib/data/paths"
import {
  validateLearningPathForm,
  validatePathStepTitle,
} from "@/lib/paths"

export async function createLearningPathAction(
  input: LearningPathInput
): Promise<DataResult<LearningPath>> {
  const validation = validateLearningPathForm(input)
  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error:
        validation.errors.title ??
        validation.errors.description ??
        "Please check your roadmap details and try again.",
      code: "database_error",
    }
  }

  const result = await createLearningPath(validation.sanitized)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function updateLearningPathAction(
  pathId: string,
  input: LearningPathInput
): Promise<DataResult<LearningPath>> {
  if (!pathId.trim()) {
    return { data: null, error: "Invalid learning path ID.", code: "database_error" }
  }

  const validation = validateLearningPathForm(input)
  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error:
        validation.errors.title ??
        validation.errors.description ??
        "Please check your roadmap details and try again.",
      code: "database_error",
    }
  }

  const result = await updateLearningPath(pathId, validation.sanitized)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function deleteLearningPathAction(
  pathId: string
): Promise<DataResult<{ id: string }>> {
  if (!pathId.trim()) {
    return { data: null, error: "Invalid learning path ID.", code: "database_error" }
  }

  const result = await deleteLearningPath(pathId)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function createPathStepAction(
  pathId: string,
  title: string
): Promise<DataResult<PathStep>> {
  if (!pathId.trim()) {
    return { data: null, error: "Invalid learning path ID.", code: "database_error" }
  }

  const error = validatePathStepTitle(title)
  if (error) {
    return { data: null, error, code: "database_error" }
  }

  const result = await createPathStep(pathId, title.trim())
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function togglePathStepAction(
  stepId: string,
  completed: boolean
): Promise<DataResult<PathStep>> {
  if (!stepId.trim()) {
    return { data: null, error: "Invalid step ID.", code: "database_error" }
  }

  const result = await setPathStepCompleted(stepId, completed)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function reorderPathStepsAction(
  pathId: string,
  orderedStepIds: string[]
): Promise<DataResult<{ pathId: string }>> {
  if (!pathId.trim() || orderedStepIds.length === 0) {
    return { data: null, error: "Invalid step reorder request.", code: "database_error" }
  }

  const result = await reorderPathSteps(pathId, orderedStepIds)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}

export async function deletePathStepAction(
  stepId: string
): Promise<DataResult<{ id: string }>> {
  if (!stepId.trim()) {
    return { data: null, error: "Invalid step ID.", code: "database_error" }
  }

  const result = await deletePathStep(stepId)
  if (!result.error) {
    revalidatePath("/paths")
  }
  return result
}
