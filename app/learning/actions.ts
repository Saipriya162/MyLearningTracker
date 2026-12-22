"use server"

import { revalidatePath } from "next/cache"
import type { Topic } from "@/lib/types"
import { validateTopicForm, type SanitizedTopicInput } from "@/lib/learning"
import {
  createTopic,
  deleteTopic,
  updateTopic,
  type DataResult,
} from "@/lib/data/topics"

function getFirstValidationError(
  errors: { title?: string; category?: string; progress?: string }
): string {
  return (
    errors.title ??
    errors.category ??
    errors.progress ??
    "Please check your topic details and try again."
  )
}

/**
 * Server Action that validates and inserts a new topic for the signed-in user.
 */
export async function createTopicAction(
  input: SanitizedTopicInput
): Promise<DataResult<Topic>> {
  const validation = validateTopicForm({
    title: input.title,
    category: input.category,
    status: input.status,
    progress: String(input.progress),
  })

  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error: getFirstValidationError(validation.errors),
      code: "database_error",
    }
  }

  const result = await createTopic(validation.sanitized)
  if (!result.error) {
    revalidatePath("/learning")
  }
  return result
}

/**
 * Server Action that validates and updates an existing topic for the signed-in user.
 */
export async function updateTopicAction(
  topicId: string,
  input: SanitizedTopicInput
): Promise<DataResult<Topic>> {
  if (!topicId.trim()) {
    return {
      data: null,
      error: "Invalid topic ID.",
      code: "database_error",
    }
  }

  const validation = validateTopicForm({
    title: input.title,
    category: input.category,
    status: input.status,
    progress: String(input.progress),
  })

  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error: getFirstValidationError(validation.errors),
      code: "database_error",
    }
  }

  const result = await updateTopic(topicId, validation.sanitized)
  if (!result.error) {
    revalidatePath("/learning")
  }
  return result
}

/**
 * Server Action that deletes an existing topic for the signed-in user.
 */
export async function deleteTopicAction(
  topicId: string
): Promise<DataResult<{ id: string }>> {
  if (!topicId.trim()) {
    return {
      data: null,
      error: "Invalid topic ID.",
      code: "database_error",
    }
  }

  const result = await deleteTopic(topicId)
  if (!result.error) {
    revalidatePath("/learning")
  }
  return result
}
