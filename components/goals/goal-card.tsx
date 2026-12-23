"use client"

import * as React from "react"
import { useState } from "react"
import { Calendar, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { cn } from "cn"
import type { Goal, Milestone } from "@/lib/types"
import {
  GOAL_STATUS_META,
  formatTargetDate,
  getGoalProgress,
  validateMilestoneTitle,
} from "@/lib/goals"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"

interface GoalCardProps {
  goal: Goal
  milestones: Milestone[]
  onEditGoal: (goal: Goal) => void
  onDeleteGoal: (goal: Goal) => void
  onToggleMilestone: (milestoneId: string) => Promise<void>
  onAddMilestone: (goalId: string, title: string) => Promise<string | null>
  onDeleteMilestone: (milestoneId: string) => Promise<void>
}

/**
 * Learning goal card showing status, target date, progress bar, and interactive milestones.
 */
export function GoalCard({
  goal,
  milestones,
  onEditGoal,
  onDeleteGoal,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
}: GoalCardProps) {
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("")
  const [milestoneError, setMilestoneError] = useState<string | null>(null)
  const [isAddingMilestone, setIsAddingMilestone] = useState(false)
  const [busyMilestoneId, setBusyMilestoneId] = useState<string | null>(null)

  const statusMeta = GOAL_STATUS_META[goal.status]
  const progress = getGoalProgress(goal.id, milestones)

  async function handleAddMilestoneSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    if (isAddingMilestone) return

    const error = validateMilestoneTitle(newMilestoneTitle)
    if (error) {
      setMilestoneError(error)
      return
    }

    setMilestoneError(null)
    setIsAddingMilestone(true)
    try {
      const serverError = await onAddMilestone(
        goal.id,
        newMilestoneTitle.trim()
      )
      if (serverError) {
        setMilestoneError(serverError)
        return
      }
      setNewMilestoneTitle("")
    } finally {
      setIsAddingMilestone(false)
    }
  }

  async function runMilestoneAction(
    milestoneId: string,
    action: () => Promise<void>
  ) {
    if (busyMilestoneId) return
    setBusyMilestoneId(milestoneId)
    try {
      await action()
    } finally {
      setBusyMilestoneId(null)
    }
  }

  return (
    <Card className="flex flex-col justify-between rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className={statusMeta.badgeClassName}>
              {statusMeta.label}
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="size-3.5" />
              <span>Target: {formatTargetDate(goal.targetDate)}</span>
            </span>
          </div>
          <CardTitle className="text-lg font-semibold">{goal.title}</CardTitle>
          <CardDescription className="tabular-nums">
            {progress.totalMilestones === 0
              ? "No milestones added yet"
              : `${progress.completedMilestones} of ${progress.totalMilestones} milestones completed (${progress.percent}%)`}
          </CardDescription>
        </div>

        <CardAction className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onEditGoal(goal)}
            className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
            aria-label={`Edit ${goal.title}`}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onDeleteGoal(goal)}
            className="size-11 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label={`Delete ${goal.title}`}
          >
            <Trash2 className="size-4" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
        <div className="space-y-4">
          <Progress value={progress.percent} className="gap-0" />

          {milestones.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              Add milestones below to track step-by-step progress toward this
              goal.
            </div>
          ) : (
            <ul className="space-y-2">
              {milestones.map((milestone) => {
                const checkboxId = `goal-milestone-${milestone.id}`
                return (
                  <li
                    key={milestone.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border border-border/70 px-2.5 py-2 transition-colors duration-150",
                      milestone.done ? "bg-muted/45" : "bg-card"
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <label
                        htmlFor={checkboxId}
                        className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={milestone.done}
                          disabled={busyMilestoneId === milestone.id}
                          onCheckedChange={() =>
                            runMilestoneAction(milestone.id, () =>
                              onToggleMilestone(milestone.id)
                            )
                          }
                          aria-label={`Mark milestone "${milestone.title}" as ${milestone.done ? "incomplete" : "complete"}`}
                        />
                      </label>

                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "min-w-0 flex-1 cursor-pointer text-sm leading-snug text-foreground",
                          milestone.done &&
                            "text-muted-foreground line-through"
                        )}
                      >
                        {milestone.title}
                      </label>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={busyMilestoneId === milestone.id}
                      onClick={() =>
                        runMilestoneAction(milestone.id, () =>
                          onDeleteMilestone(milestone.id)
                        )
                      }
                      className="size-11 shrink-0 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Delete milestone "${milestone.title}"`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <form
          onSubmit={handleAddMilestoneSubmit}
          noValidate
          className="space-y-1.5 border-t border-border/70 pt-4"
        >
          <div className="flex items-center gap-2">
            <Input
              value={newMilestoneTitle}
              onChange={(e) => {
                setNewMilestoneTitle(e.target.value)
                if (milestoneError) setMilestoneError(null)
              }}
              placeholder="Add a milestone..."
              aria-label={`Add milestone to ${goal.title}`}
              aria-invalid={Boolean(milestoneError)}
              className="h-11 flex-1 rounded-xl"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={isAddingMilestone}
              className="min-h-11 shrink-0 gap-1.5 rounded-xl px-3.5"
            >
              {isAddingMilestone ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              <span>{isAddingMilestone ? "Adding..." : "Add"}</span>
            </Button>
          </div>
          {milestoneError && (
            <p className="text-xs text-destructive">{milestoneError}</p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
