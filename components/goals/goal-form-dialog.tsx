"use client"

import * as React from "react"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { cn } from "cn"
import type { Goal, GoalStatus } from "@/lib/types"
import {
  GOAL_STATUS_META,
  GOAL_STATUS_ORDER,
  type GoalFormErrors,
  type GoalFormValues,
  validateGoalForm,
} from "@/lib/goals"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

interface GoalFormDialogProps {
  open: boolean
  sessionKey: number
  goal: Goal | null
  defaultTargetDate: string
  onOpenChange: (open: boolean) => void
  onSave: (
    data: { title: string; targetDate: string; status: GoalStatus },
    existingGoalId?: string
  ) => Promise<string | null>
}

function getInitialValues(
  goal: Goal | null,
  defaultTargetDate: string
): GoalFormValues {
  if (!goal) {
    return {
      title: "",
      targetDate: defaultTargetDate,
      status: "active",
    }
  }
  return {
    title: goal.title,
    targetDate: goal.targetDate,
    status: goal.status,
  }
}

function GoalFormBody({
  goal,
  defaultTargetDate,
  onClose,
  onSave,
}: {
  goal: Goal | null
  defaultTargetDate: string
  onClose: () => void
  onSave: (
    data: { title: string; targetDate: string; status: GoalStatus },
    existingGoalId?: string
  ) => Promise<string | null>
}) {
  const isEditing = goal !== null
  const [values, setValues] = useState<GoalFormValues>(() =>
    getInitialValues(goal, defaultTargetDate)
  )
  const [errors, setErrors] = useState<GoalFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const validation = validateGoalForm(values)
    if (!validation.isValid || !validation.sanitized) {
      setErrors(validation.errors)
      return
    }

    setSubmitError(null)
    setIsSaving(true)
    try {
      const error = await onSave(validation.sanitized, goal?.id)
      if (error) {
        setSubmitError(error)
        return
      }
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit goal" : "Add learning goal"}</DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update your goal title, target date, or current status."
            : "Set a target date and break your goal into achievable milestones."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="goal-title"
            className="block text-sm font-medium text-foreground"
          >
            Goal title
          </label>
          <Input
            id="goal-title"
            value={values.title}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, title: e.target.value }))
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., Build a full-stack portfolio project"
            aria-invalid={Boolean(errors.title)}
            className="h-11 rounded-xl"
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="goal-target-date"
            className="block text-sm font-medium text-foreground"
          >
            Target date
          </label>
          <Input
            id="goal-target-date"
            type="date"
            value={values.targetDate}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, targetDate: e.target.value }))
              if (errors.targetDate) {
                setErrors((prev) => ({ ...prev, targetDate: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.targetDate)}
            className="h-11 rounded-xl"
          />
          {errors.targetDate && (
            <p className="text-xs text-destructive">{errors.targetDate}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-foreground">
            Status
          </span>
          <div
            role="radiogroup"
            aria-label="Goal status"
            className="grid grid-cols-3 gap-2"
          >
            {GOAL_STATUS_ORDER.map((statusOption) => {
              const selected = values.status === statusOption
              return (
                <button
                  key={statusOption}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    setValues((prev) => ({ ...prev, status: statusOption }))
                  }
                  className={cn(
                    "min-h-11 rounded-xl border px-2 text-xs font-medium transition-colors sm:text-sm",
                    selected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {GOAL_STATUS_META[statusOption].label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onClose}
          className="min-h-11 rounded-xl px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="min-h-11 gap-2 rounded-xl px-4"
        >
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          <span>
            {isSaving
              ? isEditing
                ? "Saving..."
                : "Creating..."
              : isEditing
                ? "Save changes"
                : "Create goal"}
          </span>
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Modal dialog for adding or editing a learning goal with target date validation.
 */
export function GoalFormDialog({
  open,
  sessionKey,
  goal,
  defaultTargetDate,
  onOpenChange,
  onSave,
}: GoalFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <GoalFormBody
          key={sessionKey}
          goal={goal}
          defaultTargetDate={defaultTargetDate}
          onClose={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}
