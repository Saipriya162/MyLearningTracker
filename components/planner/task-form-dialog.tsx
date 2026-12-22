"use client"

import * as React from "react"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { cn } from "cn"
import type { PlannerTask, Topic } from "@/lib/types"
import {
  type SanitizedTaskInput,
  type TaskFormErrors,
  type TaskFormValues,
  validatePlannerTaskForm,
} from "@/lib/planner"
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

interface TaskFormDialogProps {
  open: boolean
  sessionKey: number
  task: PlannerTask | null
  defaultDate: string
  topics: Topic[]
  onOpenChange: (open: boolean) => void
  onSave: (
    data: SanitizedTaskInput,
    existingTaskId?: string
  ) => Promise<string | null>
}

interface TaskFormBodyProps {
  task: PlannerTask | null
  defaultDate: string
  topics: Topic[]
  onClose: () => void
  onSave: (
    data: SanitizedTaskInput,
    existingTaskId?: string
  ) => Promise<string | null>
}

const MINUTE_PRESETS = [25, 30, 45, 60]

function getInitialValues(
  task: PlannerTask | null,
  defaultDate: string
): TaskFormValues {
  if (!task) {
    return {
      title: "",
      topicId: "",
      date: defaultDate,
      minutesPlanned: "30",
    }
  }

  return {
    title: task.title,
    topicId: task.topicId ?? "",
    date: task.date,
    minutesPlanned: String(task.minutesPlanned),
  }
}

function TaskFormBody({
  task,
  defaultDate,
  topics,
  onClose,
  onSave,
}: TaskFormBodyProps) {
  const isEditing = task !== null
  const [values, setValues] = useState<TaskFormValues>(() =>
    getInitialValues(task, defaultDate)
  )
  const [errors, setErrors] = useState<TaskFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const result = validatePlannerTaskForm(values)
    if (!result.isValid || !result.sanitized) {
      setErrors(result.errors)
      return
    }

    setSubmitError(null)
    setIsSaving(true)
    try {
      const error = await onSave(result.sanitized, task?.id)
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
        <DialogTitle>{isEditing ? "Edit task" : "Add task"}</DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update the task details, linked topic, or planned time."
            : "Schedule a focused learning task on your planner."}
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
            htmlFor="planner-task-title"
            className="block text-sm font-medium text-foreground"
          >
            Task title
          </label>
          <Input
            id="planner-task-title"
            value={values.title}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, title: e.target.value }))
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., Practice PostgreSQL joins"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "task-title-error" : undefined}
            className="h-11 rounded-xl"
          />
          {errors.title && (
            <p id="task-title-error" className="text-xs text-destructive">
              {errors.title}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-task-topic"
            className="block text-sm font-medium text-foreground"
          >
            Linked topic (optional)
          </label>
          <select
            id="planner-task-topic"
            value={values.topicId}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, topicId: e.target.value }))
            }
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">General study (no topic)</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="planner-task-date"
              className="block text-sm font-medium text-foreground"
            >
              Date
            </label>
            <Input
              id="planner-task-date"
              type="date"
              value={values.date}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, date: e.target.value }))
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "task-date-error" : undefined}
              className="h-11 rounded-xl"
            />
            {errors.date && (
              <p id="task-date-error" className="text-xs text-destructive">
                {errors.date}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="planner-task-minutes"
              className="block text-sm font-medium text-foreground"
            >
              Planned minutes
            </label>
            <Input
              id="planner-task-minutes"
              type="number"
              min={5}
              max={480}
              step={5}
              inputMode="numeric"
              value={values.minutesPlanned}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  minutesPlanned: e.target.value,
                }))
                if (errors.minutesPlanned) {
                  setErrors((prev) => ({ ...prev, minutesPlanned: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.minutesPlanned)}
              aria-describedby={
                errors.minutesPlanned ? "task-minutes-error" : undefined
              }
              className="h-11 rounded-xl"
            />
            {errors.minutesPlanned && (
              <p id="task-minutes-error" className="text-xs text-destructive">
                {errors.minutesPlanned}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {MINUTE_PRESETS.map((preset) => {
            const active = values.minutesPlanned === String(preset)
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setValues((prev) => ({
                    ...prev,
                    minutesPlanned: String(preset),
                  }))
                  setErrors((prev) => ({ ...prev, minutesPlanned: undefined }))
                }}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {preset} min
              </button>
            )
          })}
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
                : "Adding..."
              : isEditing
                ? "Save changes"
                : "Add task"}
          </span>
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Modal dialog for creating or editing a daily planner task with validation.
 */
export function TaskFormDialog({
  open,
  sessionKey,
  task,
  defaultDate,
  topics,
  onOpenChange,
  onSave,
}: TaskFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <TaskFormBody
          key={sessionKey}
          task={task}
          defaultDate={defaultDate}
          topics={topics}
          onClose={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}
