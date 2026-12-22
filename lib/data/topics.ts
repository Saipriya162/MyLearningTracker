import type { Topic, TopicStatus } from "@/lib/types"
import type { SanitizedTopicInput } from "@/lib/learning"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const TOPIC_COLUMNS = "id, user_id, title, category, status, progress, created_at"

interface TopicRow {
  id: string
  user_id: string
  title: string
  category: string
  status: string
  progress: number
  created_at: string
}

export type DataErrorCode = "unauthenticated" | "database_error"

export type DataResult<T> =
  | { data: T; error: null; code?: undefined }
  | { data: null; error: string; code: DataErrorCode }

const VALID_TOPIC_STATUSES = new Set<TopicStatus>([
  "not_started",
  "in_progress",
  "completed",
  "paused",
])

function toTopicStatus(value: string): TopicStatus {
  if (VALID_TOPIC_STATUSES.has(value as TopicStatus)) {
    return value as TopicStatus
  }
  return "not_started"
}

function mapTopicRow(row: TopicRow): Topic {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    category: row.category,
    status: toTopicStatus(row.status),
    progress: row.progress,
    createdAt: row.created_at,
  }
}

/**
 * Fetches all study topics belonging to the signed-in user, newest first.
 */
export async function getTopics(): Promise<DataResult<Topic[]>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your learning topics.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("topics")
      .select(TOPIC_COLUMNS)
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })

    if (error) {
      return {
        data: null,
        error: "Could not load your topics right now. Please try again.",
        code: "database_error",
      }
    }

    const rows = (data ?? []) as TopicRow[]
    return {
      data: rows.map(mapTopicRow),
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
 * Creates a new topic owned by the signed-in user.
 */
export async function createTopic(
  input: SanitizedTopicInput
): Promise<DataResult<Topic>> {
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
      .from("topics")
      .insert({
        user_id: claims.sub,
        title: input.title,
        category: input.category,
        status: input.status,
        progress: input.progress,
      })
      .select(TOPIC_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not create this topic. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapTopicRow(data as TopicRow),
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
 * Updates an existing topic owned by the signed-in user.
 */
export async function updateTopic(
  topicId: string,
  input: SanitizedTopicInput
): Promise<DataResult<Topic>> {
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
      .from("topics")
      .update({
        title: input.title,
        category: input.category,
        status: input.status,
        progress: input.progress,
      })
      .eq("id", topicId)
      .eq("user_id", claims.sub)
      .select(TOPIC_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this topic. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapTopicRow(data as TopicRow),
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
 * Deletes an existing topic owned by the signed-in user.
 */
export async function deleteTopic(
  topicId: string
): Promise<DataResult<{ id: string }>> {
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
    const { error } = await supabase
      .from("topics")
      .delete()
      .eq("id", topicId)
      .eq("user_id", claims.sub)

    if (error) {
      return {
        data: null,
        error: "Could not delete this topic. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: { id: topicId },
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
