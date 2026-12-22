"use server"

import { revalidatePath } from "next/cache"
import type { FocusSession, FocusSessionType, Topic } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import { getTopics } from "@/lib/data/topics"
import {
  createFocusSession,
  getFocusSessions,
  type CreateFocusSessionInput,
} from "@/lib/data/focus-sessions"

const VALID_SESSION_TYPES = new Set<FocusSessionType>([
  "focus",
  "short_break",
  "long_break",
])

export interface FocusTimerDataResult {
  sessions: FocusSession[]
  topics: Topic[]
  error: string | null
}

/**
 * Loads the signed-in user's focus sessions and topics for the shared Focus Timer.
 */
export async function loadFocusTimerDataAction(): Promise<FocusTimerDataResult> {
  const [sessionsResult, topicsResult] = await Promise.all([
    getFocusSessions(),
    getTopics(),
  ])

  return {
    sessions: sessionsResult.data ?? [],
    topics: topicsResult.data ?? [],
    error: sessionsResult.error,
  }
}

/**
 * Validates and persists a completed focus or break session to Supabase.
 */
export async function logFocusSessionAction(
  input: CreateFocusSessionInput
): Promise<DataResult<FocusSession>> {
  if (!VALID_SESSION_TYPES.has(input.type)) {
    return {
      data: null,
      error: "Invalid session type.",
      code: "database_error",
    }
  }

  if (!Number.isInteger(input.minutes) || input.minutes < 1 || input.minutes > 480) {
    return {
      data: null,
      error: "Session duration must be a whole number between 1 and 480 minutes.",
      code: "database_error",
    }
  }

  const parsedStartedAt = Date.parse(input.startedAt)
  if (Number.isNaN(parsedStartedAt)) {
    return {
      data: null,
      error: "Invalid session start time.",
      code: "database_error",
    }
  }

  const normalizedTopicId =
    input.topicId && input.topicId.trim().length > 0
      ? input.topicId.trim()
      : null

  const result = await createFocusSession({
    topicId: normalizedTopicId,
    startedAt: new Date(parsedStartedAt).toISOString(),
    minutes: input.minutes,
    type: input.type,
  })

  if (!result.error) {
    revalidatePath("/")
    revalidatePath("/planner")
    revalidatePath("/analytics")
    revalidatePath("/streaks")
    revalidatePath("/insights")
    revalidatePath("/profile")
  }

  return result
}
