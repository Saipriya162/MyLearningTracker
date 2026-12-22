"use client"

import * as React from "react"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { cn } from "cn"
import {
  type FutureGoalFormErrors,
  type FutureGoalFormValues,
  validateFutureGoalForm,
} from "@/lib/companion"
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

interface FutureGoalDialogProps {
  open: boolean
  sessionKey: number
  onOpenChange: (open: boolean) => void
  onCreate: (title: string, coinTarget: number) => Promise<string | null>
}

const TARGET_PRESETS = [500, 1000, 2500, 5000]

function FutureGoalFormBody({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (title: string, coinTarget: number) => Promise<string | null>
}) {
  const [values, setValues] = useState<FutureGoalFormValues>({
    title: "",
    coinTarget: "1000",
  })
  const [errors, setErrors] = useState<FutureGoalFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const validation = validateFutureGoalForm(values)
    if (!validation.isValid || !validation.sanitized) {
      setErrors(validation.errors)
      return
    }

    setSubmitError(null)
    setIsSaving(true)
    try {
      const error = await onCreate(
        validation.sanitized.title,
        validation.sanitized.coinTarget
      )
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
        <DialogTitle>Add future goal</DialogTitle>
        <DialogDescription>
          Set a real-life reward or milestone with a coin target to fund as you
          study.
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
            htmlFor="future-goal-title"
            className="block text-sm font-medium text-foreground"
          >
            Goal title
          </label>
          <Input
            id="future-goal-title"
            value={values.title}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, title: e.target.value }))
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., Noise-canceling headphones"
            aria-invalid={Boolean(errors.title)}
            className="h-11 rounded-xl"
          />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="future-goal-target"
            className="block text-sm font-medium text-foreground"
          >
            Coin target
          </label>
          <Input
            id="future-goal-target"
            type="number"
            min={50}
            max={50000}
            step={50}
            inputMode="numeric"
            value={values.coinTarget}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, coinTarget: e.target.value }))
              if (errors.coinTarget) {
                setErrors((prev) => ({ ...prev, coinTarget: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.coinTarget)}
            className="h-11 rounded-xl"
          />
          {errors.coinTarget && (
            <p className="text-xs text-destructive">{errors.coinTarget}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {TARGET_PRESETS.map((preset) => {
            const active = values.coinTarget === String(preset)
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setValues((prev) => ({
                    ...prev,
                    coinTarget: String(preset),
                  }))
                  setErrors((prev) => ({ ...prev, coinTarget: undefined }))
                }}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {preset.toLocaleString()} coins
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
          <span>{isSaving ? "Creating..." : "Create goal"}</span>
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Dialog for creating a new Future Goal with title and coin target validation.
 */
export function FutureGoalDialog({
  open,
  sessionKey,
  onOpenChange,
  onCreate,
}: FutureGoalDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <FutureGoalFormBody
          key={sessionKey}
          onClose={() => onOpenChange(false)}
          onCreate={onCreate}
        />
      </DialogContent>
    </Dialog>
  )
}
