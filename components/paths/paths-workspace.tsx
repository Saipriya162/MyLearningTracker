"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2, Plus, RefreshCw, Route, X } from "lucide-react"
import type { LearningPath, PathStep } from "@/lib/types"
import { getOrderedPathSteps } from "@/lib/paths"
import {
  createLearningPathAction,
  createPathStepAction,
  deleteLearningPathAction,
  deletePathStepAction,
  reorderPathStepsAction,
  togglePathStepAction,
  updateLearningPathAction,
} from "@/app/paths/actions"
import { PathCard } from "@/components/paths/path-card"
import { PathFormDialog } from "@/components/paths/path-form-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface PathsWorkspaceProps {
  initialPaths: LearningPath[]
  initialSteps: PathStep[]
  initialError?: string | null
}

/**
 * Interactive Learning Paths workspace for managing roadmaps and ordered steps.
 */
export function PathsWorkspace({
  initialPaths,
  initialSteps,
  initialError = null,
}: PathsWorkspaceProps) {
  const router = useRouter()
  const [paths, setPaths] = useState<LearningPath[]>(initialPaths)
  const [steps, setSteps] = useState<PathStep[]>(initialSteps)

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingPath, setEditingPath] = useState<LearningPath | null>(null)
  const [deletingPath, setDeletingPath] = useState<LearningPath | null>(null)
  const [isDeletingPath, setIsDeletingPath] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  function handleOpenCreate() {
    setEditingPath(null)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleOpenEdit(path: LearningPath) {
    setEditingPath(path)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  async function handleSavePath(
    data: { title: string; description: string },
    existingPathId?: string
  ): Promise<string | null> {
    setActionError(null)
    if (existingPathId) {
      const result = await updateLearningPathAction(existingPathId, data)
      if (result.error || !result.data) {
        return result.error ?? "Could not update this learning path."
      }
      const updated = result.data
      setPaths((prev) =>
        prev.map((path) => (path.id === existingPathId ? updated : path))
      )
      return null
    }

    const result = await createLearningPathAction(data)
    if (result.error || !result.data) {
      return result.error ?? "Could not create this learning path."
    }
    const created = result.data
    setPaths((prev) => [created, ...prev])
    return null
  }

  async function handleConfirmDeletePath() {
    if (!deletingPath || isDeletingPath) return
    setDeleteError(null)
    setIsDeletingPath(true)
    try {
      const targetId = deletingPath.id
      const result = await deleteLearningPathAction(targetId)
      if (result.error) {
        setDeleteError(result.error)
        return
      }
      setPaths((prev) => prev.filter((path) => path.id !== targetId))
      setSteps((prev) => prev.filter((step) => step.pathId !== targetId))
      setDeletingPath(null)
    } finally {
      setIsDeletingPath(false)
    }
  }

  async function handleToggleStep(stepId: string): Promise<void> {
    const target = steps.find((step) => step.id === stepId)
    if (!target) return
    setActionError(null)
    const result = await togglePathStepAction(stepId, !target.completed)
    if (result.error || !result.data) {
      setActionError(result.error ?? "Could not update this step.")
      return
    }
    const updated = result.data
    setSteps((prev) =>
      prev.map((step) => (step.id === stepId ? updated : step))
    )
  }

  async function handleAddStep(
    pathId: string,
    title: string
  ): Promise<string | null> {
    setActionError(null)
    const result = await createPathStepAction(pathId, title)
    if (result.error || !result.data) {
      return result.error ?? "Could not add this step."
    }
    const created = result.data
    setSteps((prev) => [...prev, created])
    return null
  }

  async function handleMoveStep(
    pathId: string,
    stepId: string,
    direction: "up" | "down"
  ): Promise<void> {
    const ordered = getOrderedPathSteps(pathId, steps)
    const idx = ordered.findIndex((step) => step.id === stepId)
    if (idx === -1) return

    const swapIdx = direction === "up" ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= ordered.length) return

    const reordered = [...ordered]
    const temp = reordered[idx]
    reordered[idx] = reordered[swapIdx]
    reordered[swapIdx] = temp

    setActionError(null)
    const result = await reorderPathStepsAction(
      pathId,
      reordered.map((step) => step.id)
    )
    if (result.error) {
      setActionError(result.error)
      return
    }

    const updatedPositions = new Map<string, number>(
      reordered.map((step, positionIdx) => [step.id, positionIdx + 1])
    )

    setSteps((prev) =>
      prev.map((step) => {
        const nextPos = updatedPositions.get(step.id)
        return nextPos !== undefined ? { ...step, position: nextPos } : step
      })
    )
  }

  async function handleDeleteStep(stepId: string): Promise<void> {
    setActionError(null)
    const result = await deletePathStepAction(stepId)
    if (result.error) {
      setActionError(result.error)
      return
    }
    setSteps((prev) => prev.filter((step) => step.id !== stepId))
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Learning Paths
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Follow structured step-by-step roadmaps and track progress toward
            mastery.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Add path</span>
        </Button>
      </section>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
            aria-label="Dismiss error"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {initialError && paths.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Could not load your learning paths
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {initialError}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => router.refresh()}
              className="min-h-11 gap-2 rounded-xl px-4"
            >
              <RefreshCw className="size-4" />
              <span>Try again</span>
            </Button>
          </CardContent>
        </Card>
      ) : paths.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Route className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                No learning paths yet
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Create a roadmap with ordered steps to break down big subjects
                into clear milestones.
              </p>
            </div>
            <Button
              type="button"
              onClick={handleOpenCreate}
              className="min-h-11 rounded-xl px-4"
            >
              <Plus className="size-4" />
              <span>Create your first path</span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section
          aria-label="Learning roadmaps"
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {paths.map((path) => (
            <PathCard
              key={path.id}
              path={path}
              steps={getOrderedPathSteps(path.id, steps)}
              onEditPath={handleOpenEdit}
              onDeletePath={setDeletingPath}
              onToggleStep={handleToggleStep}
              onAddStep={handleAddStep}
              onMoveStep={handleMoveStep}
              onDeleteStep={handleDeleteStep}
            />
          ))}
        </section>
      )}

      <PathFormDialog
        open={formOpen}
        sessionKey={formSessionKey}
        path={editingPath}
        onOpenChange={setFormOpen}
        onSave={handleSavePath}
      />

      <Dialog
        open={deletingPath !== null}
        onOpenChange={(open) => {
          if (isDeletingPath) return
          if (!open) {
            setDeleteError(null)
            setDeletingPath(null)
          }
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete learning path</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-medium text-foreground">
                {deletingPath?.title}
              </span>{" "}
              and all of its steps?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isDeletingPath}
              onClick={() => {
                setDeleteError(null)
                setDeletingPath(null)
              }}
              className="min-h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeletingPath}
              onClick={handleConfirmDeletePath}
              className="min-h-11 gap-2 rounded-xl px-4"
            >
              {isDeletingPath && <Loader2 className="size-4 animate-spin" />}
              <span>{isDeletingPath ? "Deleting..." : "Delete path"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
