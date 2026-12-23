"use client"

import * as React from "react"
import { useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { cn } from "cn"
import type { LearningPath, PathStep } from "@/lib/types"
import { getPathProgress, validatePathStepTitle } from "@/lib/paths"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { ProgressRing } from "@/components/ui/progress-ring"

interface PathCardProps {
  path: LearningPath
  steps: PathStep[]
  onEditPath: (path: LearningPath) => void
  onDeletePath: (path: LearningPath) => void
  onToggleStep: (stepId: string) => Promise<void>
  onAddStep: (pathId: string, title: string) => Promise<string | null>
  onMoveStep: (
    pathId: string,
    stepId: string,
    direction: "up" | "down"
  ) => Promise<void>
  onDeleteStep: (stepId: string) => Promise<void>
}

/**
 * Roadmap card displaying ordered steps, progress ring/bar, and inline step controls.
 */
export function PathCard({
  path,
  steps,
  onEditPath,
  onDeletePath,
  onToggleStep,
  onAddStep,
  onMoveStep,
  onDeleteStep,
}: PathCardProps) {
  const [newStepTitle, setNewStepTitle] = useState("")
  const [stepError, setStepError] = useState<string | null>(null)
  const [isAddingStep, setIsAddingStep] = useState(false)
  const [busyStepId, setBusyStepId] = useState<string | null>(null)

  const progress = getPathProgress(path.id, steps)
  const isComplete =
    progress.totalSteps > 0 && progress.completedSteps === progress.totalSteps

  async function handleAddStepSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isAddingStep) return

    const error = validatePathStepTitle(newStepTitle)
    if (error) {
      setStepError(error)
      return
    }

    setStepError(null)
    setIsAddingStep(true)
    try {
      const serverError = await onAddStep(path.id, newStepTitle.trim())
      if (serverError) {
        setStepError(serverError)
        return
      }
      setNewStepTitle("")
    } finally {
      setIsAddingStep(false)
    }
  }

  async function runStepAction(stepId: string, action: () => Promise<void>) {
    if (busyStepId) return
    setBusyStepId(stepId)
    try {
      await action()
    } finally {
      setBusyStepId(null)
    }
  }

  return (
    <Card className="flex flex-col justify-between rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className={cn(
                  isComplete
                    ? "bg-success/15 text-success"
                    : "bg-primary/10 text-primary"
                )}
              >
                {progress.completedSteps}/{progress.totalSteps} steps
              </Badge>
            </div>
            <CardTitle className="text-lg font-semibold">{path.title}</CardTitle>
            <CardDescription className="leading-relaxed">
              {path.description}
            </CardDescription>
          </div>

          <ProgressRing
            value={progress.completedSteps}
            max={progress.totalSteps > 0 ? progress.totalSteps : 1}
            size={72}
            strokeWidth={7}
            label={`${progress.percent}%`}
            indicatorClassName={
              isComplete ? "stroke-success" : "stroke-primary"
            }
            className="shrink-0"
          />
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-1">
        <div className="space-y-4">
          <Progress value={progress.percent} className="gap-0" />

          {steps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              No steps in this roadmap yet. Add the first step below.
            </div>
          ) : (
            <ol className="space-y-2">
              {steps.map((step, index) => {
                const checkboxId = `path-step-${step.id}`
                const isFirst = index === 0
                const isLast = index === steps.length - 1

                return (
                  <li
                    key={step.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border border-border/70 px-2.5 py-2 transition-colors duration-150",
                      step.completed ? "bg-muted/45" : "bg-card"
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <label
                        htmlFor={checkboxId}
                        className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={step.completed}
                          disabled={busyStepId === step.id}
                          onCheckedChange={() =>
                            runStepAction(step.id, () => onToggleStep(step.id))
                          }
                          aria-label={`Mark step ${index + 1} (${step.title}) as ${step.completed ? "incomplete" : "complete"}`}
                        />
                      </label>

                      <span className="shrink-0 font-heading text-xs font-semibold text-muted-foreground tabular-nums">
                        {index + 1}.
                      </span>

                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "min-w-0 flex-1 cursor-pointer text-sm leading-snug text-foreground",
                          step.completed && "text-muted-foreground line-through"
                        )}
                      >
                        {step.title}
                      </label>
                    </div>

                    <div className="flex shrink-0 items-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isFirst || busyStepId === step.id}
                        onClick={() =>
                          runStepAction(step.id, () =>
                            onMoveStep(path.id, step.id, "up")
                          )
                        }
                        className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
                        aria-label={`Move "${step.title}" up`}
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isLast || busyStepId === step.id}
                        onClick={() =>
                          runStepAction(step.id, () =>
                            onMoveStep(path.id, step.id, "down")
                          )
                        }
                        className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
                        aria-label={`Move "${step.title}" down`}
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={busyStepId === step.id}
                        onClick={() =>
                          runStepAction(step.id, () => onDeleteStep(step.id))
                        }
                        className="size-11 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete step "${step.title}"`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        <div className="space-y-4 border-t border-border/70 pt-4">
          <form onSubmit={handleAddStepSubmit} noValidate className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Input
                value={newStepTitle}
                onChange={(e) => {
                  setNewStepTitle(e.target.value)
                  if (stepError) setStepError(null)
                }}
                placeholder="Add next roadmap step..."
                aria-label={`Add step to ${path.title}`}
                aria-invalid={Boolean(stepError)}
                className="h-11 flex-1 rounded-xl"
              />
              <Button
                type="submit"
                variant="secondary"
                disabled={isAddingStep}
                className="min-h-11 shrink-0 gap-1.5 rounded-xl px-3.5"
              >
                {isAddingStep ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                <span>{isAddingStep ? "Adding..." : "Add"}</span>
              </Button>
            </div>
            {stepError && (
              <p className="text-xs text-destructive">{stepError}</p>
            )}
          </form>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onEditPath(path)}
              className="min-h-11 gap-1.5 rounded-xl px-3 text-muted-foreground hover:text-foreground"
            >
              <Pencil className="size-4" />
              <span>Edit path</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => onDeletePath(path)}
              className="min-h-11 gap-1.5 rounded-xl px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-4" />
              <span>Delete</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
