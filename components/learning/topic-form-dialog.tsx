"use client"

import * as React from "react"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { cn } from "cn"
import type { Topic, TopicStatus } from "@/lib/types"
import {
  TOPIC_STATUS_META,
  TOPIC_STATUS_ORDER,
  type SanitizedTopicInput,
  type TopicFormErrors,
  type TopicFormValues,
  validateTopicForm,
} from "@/lib/learning"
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

interface TopicFormDialogProps {
  open: boolean
  sessionKey: number
  topic: Topic | null
  onOpenChange: (open: boolean) => void
  onSave: (
    data: SanitizedTopicInput,
    existingTopicId?: string
  ) => Promise<string | null>
}

interface TopicFormBodyProps {
  topic: Topic | null
  onClose: () => void
  onSave: (
    data: SanitizedTopicInput,
    existingTopicId?: string
  ) => Promise<string | null>
}

function getInitialValues(topic: Topic | null): TopicFormValues {
  if (!topic) {
    return {
      title: "",
      category: "",
      status: "in_progress",
      progress: "0",
    }
  }

  return {
    title: topic.title,
    category: topic.category,
    status: topic.status,
    progress: String(topic.progress),
  }
}

function TopicFormBody({ topic, onClose, onSave }: TopicFormBodyProps) {
  const isEditing = topic !== null
  const [values, setValues] = useState<TopicFormValues>(() =>
    getInitialValues(topic)
  )
  const [errors, setErrors] = useState<TopicFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  function handleStatusSelect(nextStatus: TopicStatus) {
    setValues((prev) => {
      let nextProgress = prev.progress
      if (nextStatus === "completed") {
        nextProgress = "100"
      } else if (nextStatus === "not_started") {
        nextProgress = "0"
      }
      return { ...prev, status: nextStatus, progress: nextProgress }
    })
    setErrors((prev) => ({ ...prev, progress: undefined }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const result = validateTopicForm(values)
    if (!result.isValid || !result.sanitized) {
      setErrors(result.errors)
      return
    }

    setSubmitError(null)
    setIsSaving(true)
    try {
      const error = await onSave(result.sanitized, topic?.id)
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
        <DialogTitle>{isEditing ? "Edit topic" : "Add topic"}</DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update your topic details and current progress."
            : "Create a new subject to track in your learning workspace."}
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
            htmlFor="topic-title"
            className="block text-sm font-medium text-foreground"
          >
            Topic title
          </label>
          <Input
            id="topic-title"
            value={values.title}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, title: e.target.value }))
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., GraphQL APIs"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "topic-title-error" : undefined}
            className="h-11 rounded-xl"
          />
          {errors.title && (
            <p id="topic-title-error" className="text-xs text-destructive">
              {errors.title}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="topic-category"
            className="block text-sm font-medium text-foreground"
          >
            Category
          </label>
          <Input
            id="topic-category"
            value={values.category}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, category: e.target.value }))
              if (errors.category) {
                setErrors((prev) => ({ ...prev, category: undefined }))
              }
            }}
            placeholder="e.g., Web Development"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={
              errors.category ? "topic-category-error" : undefined
            }
            className="h-11 rounded-xl"
          />
          {errors.category && (
            <p id="topic-category-error" className="text-xs text-destructive">
              {errors.category}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-foreground">
            Status
          </span>
          <div
            role="radiogroup"
            aria-label="Topic status"
            className="grid grid-cols-2 gap-2"
          >
            {TOPIC_STATUS_ORDER.map((statusOption) => {
              const selected = values.status === statusOption
              return (
                <button
                  key={statusOption}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleStatusSelect(statusOption)}
                  className={cn(
                    "flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors duration-150",
                    selected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {TOPIC_STATUS_META[statusOption].label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="topic-progress"
            className="block text-sm font-medium text-foreground"
          >
            Progress (%)
          </label>
          <Input
            id="topic-progress"
            type="number"
            min={0}
            max={100}
            step={1}
            inputMode="numeric"
            value={values.progress}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, progress: e.target.value }))
              if (errors.progress) {
                setErrors((prev) => ({ ...prev, progress: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.progress)}
            aria-describedby={
              errors.progress ? "topic-progress-error" : undefined
            }
            className="h-11 rounded-xl"
          />
          {errors.progress && (
            <p id="topic-progress-error" className="text-xs text-destructive">
              {errors.progress}
            </p>
          )}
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
                : "Create topic"}
          </span>
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Modal dialog for adding or editing a learning topic with inline validation.
 */
export function TopicFormDialog({
  open,
  sessionKey,
  topic,
  onOpenChange,
  onSave,
}: TopicFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <TopicFormBody
          key={sessionKey}
          topic={topic}
          onClose={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}
