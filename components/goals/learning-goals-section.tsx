"use client"

import { useState } from "react"
import { Plus, Target } from "lucide-react"
import type { Goal, GoalStatus, Milestone } from "@/lib/types"
import {
  GOAL_STATUS_META,
  GOAL_STATUS_ORDER,
  type GoalFilterValue,
} from "@/lib/goals"
import { MOCK_USER_ID } from "@/lib/mock-data"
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
}: LearningGoalsSectionProps) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals)
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones)
  const [activeFilter, setActiveFilter] = useState<GoalFilterValue>("all")

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null)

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

  function handleSaveGoal(
    data: { title: string; targetDate: string; status: GoalStatus },
    existingGoalId?: string
  ) {
    if (existingGoalId) {
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === existingGoalId
            ? {
                ...goal,
                title: data.title,
                targetDate: data.targetDate,
                status: data.status,
              }
            : goal
        )
      )
      return
    }

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      userId: MOCK_USER_ID,
      title: data.title,
      targetDate: data.targetDate,
      status: data.status,
    }
    setGoals((prev) => [newGoal, ...prev])
  }

  function handleConfirmDeleteGoal() {
    if (!deletingGoal) return
    const targetId = deletingGoal.id
    setGoals((prev) => prev.filter((goal) => goal.id !== targetId))
    setMilestones((prev) =>
      prev.filter((milestone) => milestone.goalId !== targetId)
    )
    setDeletingGoal(null)
  }

  function handleToggleMilestone(milestoneId: string) {
    setMilestones((prev) =>
      prev.map((milestone) =>
        milestone.id === milestoneId
          ? { ...milestone, done: !milestone.done }
          : milestone
      )
    )
  }

  function handleAddMilestone(goalId: string, title: string) {
    const newMilestone: Milestone = {
      id: `milestone-${Date.now()}`,
      goalId,
      title,
      done: false,
    }
    setMilestones((prev) => [...prev, newMilestone])
  }

  function handleDeleteMilestone(milestoneId: string) {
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

      {filteredGoals.length === 0 ? (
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
          if (!open) setDeletingGoal(null)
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

          <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingGoal(null)}
              className="min-h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDeleteGoal}
              className="min-h-11 rounded-xl px-4"
            >
              Delete goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
