"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2, Plus, RefreshCw, Target, X } from "lucide-react"
import type { Goal, GoalStatus, Milestone } from "@/lib/types"
import {
  GOAL_STATUS_META,
  GOAL_STATUS_ORDER,
  type GoalFilterValue,
} from "@/lib/goals"
import {
  createGoalAction,
  createMilestoneAction,
  deleteGoalAction,
  deleteMilestoneAction,
  toggleMilestoneAction,
  updateGoalAction,
} from "@/app/goals/actions"
import { GoalCard } from "@/components/goals/goal-card"
import { GoalFormDialog } from "@/components/goals/goal-form-dialog"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface LearningGoalsSectionProps {
  initialGoals: Goal[]
  initialMilestones: Milestone[]
  initialError?: string | null
}

const FILTER_OPTIONS: GoalFilterValue[] = ["all", ...GOAL_STATUS_ORDER]

function isGoalFilterValue(value: unknown): value is GoalFilterValue {
  return (
    typeof value === "string" &&
    FILTER_OPTIONS.includes(value as GoalFilterValue)
  )
}

/**
 * Interactive Learning Goals & Milestones section with status filters and CRUD dialogs.
 */
export function LearningGoalsSection({
  initialGoals,
  initialMilestones,
  initialError = null,
}: LearningGoalsSectionProps) {
  const router = useRouter()
  const [goals, setGoals] = useState<Goal[]>(initialGoals)
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones)
  const [activeFilter, setActiveFilter] = useState<GoalFilterValue>("all")

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null)
  const [isDeletingGoal, setIsDeletingGoal] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const filteredGoals =
    activeFilter === "all"
      ? goals
      : goals.filter((goal) => goal.status === activeFilter)

  function getCountForFilter(filter: GoalFilterValue): number {
    if (filter === "all") return goals.length
    return goals.filter((goal) => goal.status === filter).length
  }

  function handleOpenCreate() {
    setEditingGoal(null)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleOpenEdit(goal: Goal) {
    setEditingGoal(goal)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  async function handleSaveGoal(
    data: { title: string; targetDate: string; status: GoalStatus },
    existingGoalId?: string
  ): Promise<string | null> {
    setActionError(null)
    if (existingGoalId) {
      const result = await updateGoalAction(existingGoalId, data)
      if (result.error || !result.data) {
        return result.error ?? "Could not update this learning goal."
      }
      const updated = result.data
      setGoals((prev) =>
        prev.map((goal) => (goal.id === existingGoalId ? updated : goal))
      )
      return null
    }

    const result = await createGoalAction(data)
    if (result.error || !result.data) {
      return result.error ?? "Could not create this learning goal."
    }
    const created = result.data
    setGoals((prev) => [created, ...prev])
    return null
  }

  async function handleConfirmDeleteGoal() {
    if (!deletingGoal || isDeletingGoal) return
    setDeleteError(null)
    setIsDeletingGoal(true)
    try {
      const targetId = deletingGoal.id
      const result = await deleteGoalAction(targetId)
      if (result.error) {
        setDeleteError(result.error)
        return
      }
      setGoals((prev) => prev.filter((goal) => goal.id !== targetId))
      setMilestones((prev) =>
        prev.filter((milestone) => milestone.goalId !== targetId)
      )
      setDeletingGoal(null)
    } finally {
      setIsDeletingGoal(false)
    }
  }

  async function handleToggleMilestone(milestoneId: string): Promise<void> {
    const target = milestones.find((milestone) => milestone.id === milestoneId)
    if (!target) return
    setActionError(null)
    const result = await toggleMilestoneAction(milestoneId, !target.done)
    if (result.error || !result.data) {
      setActionError(result.error ?? "Could not update this milestone.")
      return
    }
    const updated = result.data
    setMilestones((prev) =>
      prev.map((milestone) =>
        milestone.id === milestoneId ? updated : milestone
      )
    )
  }

  async function handleAddMilestone(
    goalId: string,
    title: string
  ): Promise<string | null> {
    setActionError(null)
    const result = await createMilestoneAction(goalId, title)
    if (result.error || !result.data) {
      return result.error ?? "Could not add this milestone."
    }
    const created = result.data
    setMilestones((prev) => [...prev, created])
    return null
  }

  async function handleDeleteMilestone(milestoneId: string): Promise<void> {
    setActionError(null)
    const result = await deleteMilestoneAction(milestoneId)
    if (result.error) {
      setActionError(result.error)
      return
    }
    setMilestones((prev) =>
      prev.filter((milestone) => milestone.id !== milestoneId)
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={activeFilter}
          onValueChange={(nextValue) => {
            if (isGoalFilterValue(nextValue)) {
              setActiveFilter(nextValue)
            }
          }}
        >
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1 sm:w-fit">
            {FILTER_OPTIONS.map((filter) => {
              const label =
                filter === "all" ? "All" : GOAL_STATUS_META[filter].label
              const count = getCountForFilter(filter)

              return (
                <TabsTrigger
                  key={filter}
                  value={filter}
                  className="min-h-11 rounded-lg px-3.5"
                >
                  <span>{label}</span>
                  <span className="ml-1 text-xs text-muted-foreground tabular-nums">
                    ({count})
                  </span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Add goal</span>
        </Button>
      </div>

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

      {initialError && goals.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Could not load your learning goals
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
      ) : filteredGoals.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Target className="size-6" />
            </span>

            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                {goals.length === 0
                  ? "No learning goals yet"
                  : `No ${
                      activeFilter === "all"
                        ? ""
                        : GOAL_STATUS_META[activeFilter].label.toLowerCase()
                    } goals`}
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {goals.length === 0
                  ? "Create a goal with a target date and break it into milestones."
                  : "Switch to another status filter or create a new goal."}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {goals.length > 0 && activeFilter !== "all" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveFilter("all")}
                  className="min-h-11 rounded-xl px-4"
                >
                  Show all goals
                </Button>
              )}
              <Button
                type="button"
                onClick={handleOpenCreate}
                className="min-h-11 rounded-xl px-4"
              >
                <Plus className="size-4" />
                <span>Add goal</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              milestones={milestones.filter((m) => m.goalId === goal.id)}
              onEditGoal={handleOpenEdit}
              onDeleteGoal={setDeletingGoal}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onDeleteMilestone={handleDeleteMilestone}
            />
          ))}
        </div>
      )}

      <GoalFormDialog
        open={formOpen}
        sessionKey={formSessionKey}
        goal={editingGoal}
        defaultTargetDate="2027-01-31"
        onOpenChange={setFormOpen}
        onSave={handleSaveGoal}
      />

      <Dialog
        open={deletingGoal !== null}
        onOpenChange={(open) => {
          if (isDeletingGoal) return
          if (!open) {
            setDeleteError(null)
            setDeletingGoal(null)
          }
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete learning goal</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-medium text-foreground">
                {deletingGoal?.title}
              </span>{" "}
              and all of its milestones?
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
              disabled={isDeletingGoal}
              onClick={() => {
                setDeleteError(null)
                setDeletingGoal(null)
              }}
              className="min-h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeletingGoal}
              onClick={handleConfirmDeleteGoal}
              className="min-h-11 gap-2 rounded-xl px-4"
            >
              {isDeletingGoal && <Loader2 className="size-4 animate-spin" />}
              <span>{isDeletingGoal ? "Deleting..." : "Delete goal"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
