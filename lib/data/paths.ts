import type { LearningPath, PathStep } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const PATH_COLUMNS = "id, user_id, title, description"
const STEP_COLUMNS = "id, path_id, title, position, completed"

interface LearningPathRow {
  id: string
  user_id: string
  title: string
  description: string
}

interface PathStepRow {
  id: string
  path_id: string
  title: string
  position: number
  completed: boolean
}

export interface LearningPathInput {
  title: string
  description: string
}

export interface PathsAndStepsData {
  paths: LearningPath[]
  steps: PathStep[]
}

function mapPathRow(row: LearningPathRow): LearningPath {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
  }
}

function mapStepRow(row: PathStepRow): PathStep {
  return {
    id: row.id,
    pathId: row.path_id,
    title: row.title,
    position: row.position,
    completed: row.completed,
  }
}

/**
 * Fetches all learning paths owned by the signed-in user and their ordered steps.
 */
export async function getLearningPathsAndSteps(): Promise<
  DataResult<PathsAndStepsData>
> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your learning paths.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data: pathsData, error: pathsError } = await supabase
      .from("learning_paths")
      .select(PATH_COLUMNS)
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })

    if (pathsError) {
      return {
        data: null,
        error: "Could not load your learning paths right now. Please try again.",
        code: "database_error",
      }
    }

    const pathRows = (pathsData ?? []) as LearningPathRow[]
    const paths = pathRows.map(mapPathRow)

    if (paths.length === 0) {
      return { data: { paths: [], steps: [] }, error: null }
    }

    const pathIds = paths.map((p) => p.id)
    const { data: stepsData, error: stepsError } = await supabase
      .from("path_steps")
      .select(STEP_COLUMNS)
      .in("path_id", pathIds)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true })

    if (stepsError) {
      return {
        data: null,
        error: "Could not load roadmap steps right now. Please try again.",
        code: "database_error",
      }
    }

    const stepRows = (stepsData ?? []) as PathStepRow[]
    return {
      data: {
        paths,
        steps: stepRows.map(mapStepRow),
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
 * Creates a new learning path owned by the signed-in user.
 */
export async function createLearningPath(
  input: LearningPathInput
): Promise<DataResult<LearningPath>> {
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
      .from("learning_paths")
      .insert({
        user_id: claims.sub,
        title: input.title,
        description: input.description,
      })
      .select(PATH_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not create this learning path. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapPathRow(data as LearningPathRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Updates a learning path owned by the signed-in user.
 */
export async function updateLearningPath(
  pathId: string,
  input: LearningPathInput
): Promise<DataResult<LearningPath>> {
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
      .from("learning_paths")
      .update({
        title: input.title,
        description: input.description,
      })
      .eq("id", pathId)
      .eq("user_id", claims.sub)
      .select(PATH_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this learning path. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapPathRow(data as LearningPathRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Deletes a learning path (and cascades its steps via FK).
 */
export async function deleteLearningPath(
  pathId: string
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
      .from("learning_paths")
      .delete()
      .eq("id", pathId)
      .eq("user_id", claims.sub)

    if (error) {
      return {
        data: null,
        error: "Could not delete this learning path. Please try again.",
        code: "database_error",
      }
    }

    return { data: { id: pathId }, error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Appends a new step at the end of a learning path owned by the signed-in user.
 */
export async function createPathStep(
  pathId: string,
  title: string
): Promise<DataResult<PathStep>> {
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
    const { data: existingRows, error: posError } = await supabase
      .from("path_steps")
      .select("position")
      .eq("path_id", pathId)
      .order("position", { ascending: false })
      .limit(1)

    if (posError) {
      return {
        data: null,
        error: "Could not add this step right now. Please try again.",
        code: "database_error",
      }
    }

    const latestPosition =
      existingRows && existingRows.length > 0
        ? (existingRows[0] as { position: number }).position
        : 0

    const { data, error } = await supabase
      .from("path_steps")
      .insert({
        path_id: pathId,
        title,
        position: latestPosition + 1,
        completed: false,
      })
      .select(STEP_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not add this step. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapStepRow(data as PathStepRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Updates completion state for a roadmap step (authorized by parent RLS policy).
 */
export async function setPathStepCompleted(
  stepId: string,
  completed: boolean
): Promise<DataResult<PathStep>> {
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
      .from("path_steps")
      .update({ completed })
      .eq("id", stepId)
      .select(STEP_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not update this step. Please try again.",
        code: "database_error",
      }
    }

    return { data: mapStepRow(data as PathStepRow), error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Persists new 1-based positions for steps inside a learning path.
 */
export async function reorderPathSteps(
  pathId: string,
  orderedStepIds: string[]
): Promise<DataResult<{ pathId: string }>> {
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
    const updates = orderedStepIds.map((stepId, index) =>
      supabase
        .from("path_steps")
        .update({ position: index + 1 })
        .eq("id", stepId)
        .eq("path_id", pathId)
    )

    const results = await Promise.all(updates)
    const failed = results.find((res) => res.error)
    if (failed?.error) {
      return {
        data: null,
        error: "Could not save the new step order. Please try again.",
        code: "database_error",
      }
    }

    return { data: { pathId }, error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Deletes a roadmap step (authorized by parent RLS policy).
 */
export async function deletePathStep(
  stepId: string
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
    const { error } = await supabase.from("path_steps").delete().eq("id", stepId)

    if (error) {
      return {
        data: null,
        error: "Could not delete this step. Please try again.",
        code: "database_error",
      }
    }

    return { data: { id: stepId }, error: null }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}
