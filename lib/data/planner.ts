import type { PlannerTask } from "@/lib/types"
import type { SanitizedTaskInput } from "@/lib/planner"
import type { DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const PLANNER_TASK_COLUMNS = "id, user_id, topic_id, title, date, done, minutes_planned"

interface PlannerTaskRow {
  id: string
  user_id: string
  topic_id: string | null
  title: string
  date: string
  done: boolean
  minutes_planned: number
}

function mapPlannerTaskRow(row: PlannerTaskRow): PlannerTask {
  return {
    id: row.id,
    userId: row.user_id,
    topicId: row.topic_id,
    title: row.title,
    date: row.date,
    done: row.done,
    minutesPlanned: row.minutes_planned,
  }
}

/**
 * Fetches all planner tasks belonging to the signed-in user ordered by date and creation time.
 */
export async function getPlannerTasks(): Promise<DataResult<PlannerTask[]>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your daily planner.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("planner_tasks")
      .select(PLANNER_TASK_COLUMNS)
      .eq("user_id", claims.sub)
      .order("date", { ascending: true })
      .order("created_at", { ascending: true })

    if (error) {
      return {
        data: null,
        error: "Could not load your planner tasks right now. Please try again.",
        code: "database_error",
      }
    }

    const rows = (data ?? []) as PlannerTaskRow[]
    return {
      data: rows.map(mapPlannerTaskRow),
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
 * Creates a new planner task owned by the signed-in user.
 */
export async function createPlannerTask(
  input: SanitizedTaskInput
): Promise<DataResult<PlannerTask>> {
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
      .from("planner_tasks")
      .insert({
        user_id: claims.sub,
        topic_id: input.topicId,
        title: input.title,
        date: input.date,
        done: false,
        minutes_planned: input.minutesPlanned,
      })
      .select(PLANNER_TASK_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not create this task. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapPlannerTaskRow(data as PlannerTaskRow),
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
 * Updates an existing planner task owned by the signed-in user.
 */
export async function updatePlannerTask(
  taskId: string,
  input: SanitizedTaskInput
): Promise<DataResult<PlannerTask>> {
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
      .from("planner_tasks")
      .update({
        topic_id: input.topicId,
        title: input.title,
        date: input.date,
        minutes_planned: input.minutesPlanned,
      })
      .eq("id", taskId)
      .eq("user_id", claims.sub)
      .select(PLANNER_TASK_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this task. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapPlannerTaskRow(data as PlannerTaskRow),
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
 * Updates completion status for a planner task owned by the signed-in user.
 */
export async function setPlannerTaskDone(
  taskId: string,
  done: boolean
): Promise<DataResult<PlannerTask>> {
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
      .from("planner_tasks")
      .update({ done })
      .eq("id", taskId)
      .eq("user_id", claims.sub)
      .select(PLANNER_TASK_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this task's status. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapPlannerTaskRow(data as PlannerTaskRow),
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
 * Deletes a planner task owned by the signed-in user.
 */
export async function deletePlannerTask(
  taskId: string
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
      .from("planner_tasks")
      .delete()
      .eq("id", taskId)
      .eq("user_id", claims.sub)

    if (error) {
      return {
        data: null,
        error: "Could not delete this task. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: { id: taskId },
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
