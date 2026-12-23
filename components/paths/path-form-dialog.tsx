"use client"

import * as React from "react"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import type { LearningPath } from "@/lib/types"
import {
  type LearningPathFormErrors,
  type LearningPathFormValues,
  validateLearningPathForm,
} from "@/lib/paths"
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

interface PathFormDialogProps {
  open: boolean
  sessionKey: number
  path: LearningPath | null
  onOpenChange: (open: boolean) => void
  onSave: (
    data: { title: string; description: string },
    existingPathId?: string
  ) => Promise<string | null>
}

function getInitialValues(path: LearningPath | null): LearningPathFormValues {
  if (!path) {
    return { title: "", description: "" }
  }
  return { title: path.title, description: path.description }
}

function PathFormBody({
  path,
  onClose,
  onSave,
}: {
  path: LearningPath | null
  onClose: () => void
  onSave: (
    data: { title: string; description: string },
    existingPathId?: string
  ) => Promise<string | null>
}) {
  const isEditing = path !== null
  const [values, setValues] = useState<LearningPathFormValues>(() =>
    getInitialValues(path)
  )
  const [errors, setErrors] = useState<LearningPathFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const validation = validateLearningPathForm(values)
    if (!validation.isValid || !validation.sanitized) {
      setErrors(validation.errors)
      return
    }

    setSubmitError(null)
    setIsSaving(true)
    try {
      const error = await onSave(validation.sanitized, path?.id)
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
        <DialogTitle>
          {isEditing ? "Edit learning path" : "Create learning path"}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update your roadmap title and description."
            : "Define a structured roadmap and add ordered steps to follow."}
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
            htmlFor="path-title"
            className="block text-sm font-medium text-foreground"
          >
            Roadmap title
          </label>
          <Input
            id="path-title"
            value={values.title}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, title: e.target.value }))
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., System Design & Distributed Systems"
            aria-invalid={Boolean(errors.title)}
            className="h-11 rounded-xl"
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="path-description"
            className="block text-sm font-medium text-foreground"
          >
            Description
          </label>
          <textarea
            id="path-description"
            rows={3}
            value={values.description}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, description: e.target.value }))
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }))
              }
            }}
            placeholder="Briefly describe what this learning path covers..."
            aria-invalid={Boolean(errors.description)}
            className="w-full rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30"
          />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description}</p>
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
                : "Create path"}
          </span>
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Modal dialog for adding or editing a learning path roadmap.
 */
export function PathFormDialog({
  open,
  sessionKey,
  path,
  onOpenChange,
  onSave,
}: PathFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <PathFormBody
          key={sessionKey}
          path={path}
          onClose={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}
