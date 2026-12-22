import type { FocusSession, FocusSessionType } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const FOCUS_SESSION_COLUMNS = "id, user_id, topic_id, started_at, minutes, type"

interface FocusSessionRow {
  id: string
  user_id: string
  topic_id: string | null
  started_at: string
  minutes: number
  type: string
}

export interface CreateFocusSessionInput {
  topicId: string | null
  startedAt: string
  minutes: number
  type: FocusSessionType
}

const VALID_SESSION_TYPES = new Set<FocusSessionType>([
  "focus",
  "short_break",
  "long_break",
])

function toSessionType(value: string): FocusSessionType {
  if (VALID_SESSION_TYPES.has(value as FocusSessionType)) {
    return value as FocusSessionType
  }
  return "focus"
}

function mapFocusSessionRow(row: FocusSessionRow): FocusSession {
  return {
    id: row.id,
    userId: row.user_id,
    topicId: row.topic_id,
    startedAt: row.started_at,
    minutes: row.minutes,
    type: toSessionType(row.type),
  }
}

/**
 * Fetches all focus and break sessions belonging to the signed-in user, oldest first.
 */
export async function getFocusSessions(): Promise<DataResult<FocusSession[]>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your focus sessions.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("focus_sessions")
      .select(FOCUS_SESSION_COLUMNS)
      .eq("user_id", claims.sub)
      .order("started_at", { ascending: true })

    if (error) {
      return {
        data: null,
        error: "Could not load your focus sessions right now. Please try again.",
        code: "database_error",
      }
    }

    const rows = (data ?? []) as FocusSessionRow[]
    return {
      data: rows.map(mapFocusSessionRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Inserts a newly completed focus or break session owned by the signed-in user.
 */
export async function createFocusSession(
  input: CreateFocusSessionInput
): Promise<DataResult<FocusSession>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Your session has expired. Please sign in again.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("focus_sessions")
      .insert({
        user_id: claims.sub,
        topic_id: input.topicId,
        started_at: input.startedAt,
        minutes: input.minutes,
        type: input.type,
      })
      .select(FOCUS_SESSION_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not save this focus session. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapFocusSessionRow(data as FocusSessionRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}
