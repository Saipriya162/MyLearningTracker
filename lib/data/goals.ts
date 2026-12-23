import type { Goal, GoalStatus, Milestone } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const GOAL_COLUMNS = "id, user_id, title, target_date, status"
const MILESTONE_COLUMNS = "id, goal_id, title, done"

interface GoalRow {
  id: string
  user_id: string
  title: string
  target_date: string | null
  status: string
}

interface MilestoneRow {
  id: string
  goal_id: string
  title: string
  done: boolean
}

export interface GoalInput {
  title: string
  targetDate: string
  status: GoalStatus
}

export interface GoalsAndMilestonesData {
  goals: Goal[]
  milestones: Milestone[]
}

const VALID_GOAL_STATUSES = new Set<GoalStatus>([
  "active",
  "completed",
  "paused",
])

function toGoalStatus(value: string): GoalStatus {
  if (VALID_GOAL_STATUSES.has(value as GoalStatus)) {
    return value as GoalStatus
  }
  return "active"
}

function mapGoalRow(row: GoalRow): Goal {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    targetDate: row.target_date ?? "",
    status: toGoalStatus(row.status),
  }
}

function mapMilestoneRow(row: MilestoneRow): Milestone {
  return {
    id: row.id,
    goalId: row.goal_id,
    title: row.title,
    done: row.done,
  }
}

/**
 * Fetches all learning goals owned by the signed-in user and their milestones.
 */
export async function getGoalsAndMilestones(): Promise<
  DataResult<GoalsAndMilestonesData>
> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your learning goals.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data: goalsData, error: goalsError } = await supabase
      .from("goals")
      .select(GOAL_COLUMNS)
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })

    if (goalsError) {
      return {
        data: null,
        error: "Could not load your learning goals right now. Please try again.",
        code: "database_error",
      }
    }

    const goalRows = (goalsData ?? []) as GoalRow[]
    const goals = goalRows.map(mapGoalRow)

    if (goals.length === 0) {
      return { data: { goals: [], milestones: [] }, error: null }
    }

    const goalIds = goals.map((g) => g.id)
    const { data: milestonesData, error: milestonesError } = await supabase
      .from("milestones")
      .select(MILESTONE_COLUMNS)
      .in("goal_id", goalIds)
      .order("created_at", { ascending: true })

    if (milestonesError) {
      return {
        data: null,
        error: "Could not load goal milestones right now. Please try again.",
        code: "database_error",
      }
    }

    const milestoneRows = (milestonesData ?? []) as MilestoneRow[]
    return {
      data: {
        goals,
        milestones: milestoneRows.map(mapMilestoneRow),
      },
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
 * Creates a new learning goal owned by the signed-in user.
 */
export async function createGoal(input: GoalInput): Promise<DataResult<Goal>> {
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
      .from("goals")
      .insert({
        user_id: claims.sub,
        title: input.title,
        target_date: input.targetDate || null,
        status: input.status,
      })
      .select(GOAL_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not create this learning goal. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapGoalRow(data as GoalRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Updates a learning goal owned by the signed-in user.
 */
export async function updateGoal(
  goalId: string,
  input: GoalInput
): Promise<DataResult<Goal>> {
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
      .from("goals")
      .update({
        title: input.title,
        target_date: input.targetDate || null,
        status: input.status,
      })
      .eq("id", goalId)
      .eq("user_id", claims.sub)
      .select(GOAL_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this learning goal. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapGoalRow(data as GoalRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Deletes a learning goal (and cascades its milestones via FK).
 */
export async function deleteGoal(
  goalId: string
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
      .from("goals")
      .delete()
      .eq("id", goalId)
      .eq("user_id", claims.sub)

    if (error) {
      return {
        data: null,
        error: "Could not delete this learning goal. Please try again.",
        code: "database_error",
      }
    }

    return { data: { id: goalId }, error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Adds a milestone to a learning goal (authorized by parent RLS policy).
 */
export async function createMilestone(
  goalId: string,
  title: string
): Promise<DataResult<Milestone>> {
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
      .from("milestones")
      .insert({
        goal_id: goalId,
        title,
        done: false,
      })
      .select(MILESTONE_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not add this milestone. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapMilestoneRow(data as MilestoneRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Updates completion status for a milestone (authorized by parent RLS policy).
 */
export async function setMilestoneDone(
  milestoneId: string,
  done: boolean
): Promise<DataResult<Milestone>> {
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
      .from("milestones")
      .update({ done })
      .eq("id", milestoneId)
      .select(MILESTONE_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this milestone. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapMilestoneRow(data as MilestoneRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Deletes a milestone (authorized by parent RLS policy).
 */
export async function deleteMilestone(
  milestoneId: string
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
      .from("milestones")
      .delete()
      .eq("id", milestoneId)

    if (error) {
      return {
        data: null,
        error: "Could not delete this milestone. Please try again.",
        code: "database_error",
      }
    }

    return { data: { id: milestoneId }, error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}
