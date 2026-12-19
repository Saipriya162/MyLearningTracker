"use client"

import { useState } from "react"
import { Plus, Route } from "lucide-react"
import type { LearningPath, PathStep } from "@/lib/types"
import { MOCK_USER_ID } from "@/lib/mock-data"
import { getOrderedPathSteps } from "@/lib/paths"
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
}

/**
 * Interactive Learning Paths workspace for managing roadmaps and ordered steps.
 */
export function PathsWorkspace({
  initialPaths,
  initialSteps,
}: PathsWorkspaceProps) {
  const [paths, setPaths] = useState<LearningPath[]>(initialPaths)
  const [steps, setSteps] = useState<PathStep[]>(initialSteps)

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingPath, setEditingPath] = useState<LearningPath | null>(null)
  const [deletingPath, setDeletingPath] = useState<LearningPath | null>(null)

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

  function handleSavePath(
    data: { title: string; description: string },
    existingPathId?: string
  ) {
    if (existingPathId) {
      setPaths((prev) =>
        prev.map((path) =>
          path.id === existingPathId
            ? { ...path, title: data.title, description: data.description }
            : path
        )
      )
      return
    }

    const newPath: LearningPath = {
      id: `path-${Date.now()}`,
      userId: MOCK_USER_ID,
      title: data.title,
      description: data.description,
    }
    setPaths((prev) => [newPath, ...prev])
  }

  function handleConfirmDeletePath() {
    if (!deletingPath) return
    const targetId = deletingPath.id
    setPaths((prev) => prev.filter((path) => path.id !== targetId))
    setSteps((prev) => prev.filter((step) => step.pathId !== targetId))
    setDeletingPath(null)
  }

  function handleToggleStep(stepId: string) {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    )
  }

  function handleAddStep(pathId: string, title: string) {
    setSteps((prev) => {
      const existing = prev.filter((step) => step.pathId === pathId)
      const maxPos = existing.reduce(
        (max, step) => (step.position > max ? step.position : max),
        0
      )
      const newStep: PathStep = {
        id: `step-${Date.now()}`,
        pathId,
        title,
        position: maxPos + 1,
        completed: false,
      }
      return [...prev, newStep]
    })
  }

  function handleMoveStep(
    pathId: string,
    stepId: string,
    direction: "up" | "down"
  ) {
    setSteps((prev) => {
      const ordered = getOrderedPathSteps(pathId, prev)
      const idx = ordered.findIndex((step) => step.id === stepId)
      if (idx === -1) return prev

      const swapIdx = direction === "up" ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= ordered.length) return prev

      const reordered = [...ordered]
      const temp = reordered[idx]
      reordered[idx] = reordered[swapIdx]
      reordered[swapIdx] = temp

      const updatedPositions = new Map<string, number>(
        reordered.map((step, positionIdx) => [step.id, positionIdx + 1])
      )

      return prev.map((step) => {
        const nextPos = updatedPositions.get(step.id)
        return nextPos !== undefined ? { ...step, position: nextPos } : step
      })
    })
  }

  function handleDeleteStep(stepId: string) {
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

      {paths.length === 0 ? (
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
          if (!open) setDeletingPath(null)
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

          <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingPath(null)}
              className="min-h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDeletePath}
              className="min-h-11 rounded-xl px-4"
            >
              Delete path
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
