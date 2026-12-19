"use client"

import * as React from "react"
import { useState } from "react"
import { cn } from "cn"
import type { FocusTimerSettings } from "@/lib/types"
import {
  type DurationFormErrors,
  type DurationFormValues,
  TIMER_MODE_META,
  TIMER_MODE_ORDER,
  validateTimerDurations,
} from "@/lib/focus-timer"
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

interface TimerSettingsDialogProps {
  open: boolean
  sessionKey: number
  settings: FocusTimerSettings
  onOpenChange: (open: boolean) => void
  onSave: (nextSettings: FocusTimerSettings) => void
}

interface TimerSettingsBodyProps {
  settings: FocusTimerSettings
  onClose: () => void
  onSave: (nextSettings: FocusTimerSettings) => void
}

function TimerSettingsBody({
  settings,
  onClose,
  onSave,
}: TimerSettingsBodyProps) {
  const [durations, setDurations] = useState<DurationFormValues>({
    focus: String(settings.durations.focus),
    short_break: String(settings.durations.short_break),
    long_break: String(settings.durations.long_break),
  })
  const [autoSwitch, setAutoSwitch] = useState(settings.autoSwitch)
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled)
  const [errors, setErrors] = useState<DurationFormErrors>({})

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateTimerDurations(durations)
    if (!validation.isValid || !validation.durations) {
      setErrors(validation.errors)
      return
    }

    onSave({
      durations: validation.durations,
      autoSwitch,
      soundEnabled,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <DialogHeader>
        <DialogTitle>Timer settings</DialogTitle>
        <DialogDescription>
          Customize session lengths and behavior after a timer finishes.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {TIMER_MODE_ORDER.map((mode) => {
            const inputId = `timer-duration-${mode}`
            const errorMsg = errors[mode]
            return (
              <div key={mode} className="space-y-1.5">
                <label
                  htmlFor={inputId}
                  className="block text-xs font-medium text-foreground"
                >
                  {TIMER_MODE_META[mode].label} (m)
                </label>
                <Input
                  id={inputId}
                  type="number"
                  min={1}
                  max={180}
                  step={1}
                  inputMode="numeric"
                  value={durations[mode]}
                  onChange={(e) => {
                    const value = e.target.value
                    setDurations((prev) => ({ ...prev, [mode]: value }))
                    if (errorMsg) {
                      setErrors((prev) => ({ ...prev, [mode]: undefined }))
                    }
                  }}
                  aria-invalid={Boolean(errorMsg)}
                  className="h-11 rounded-xl"
                />
                {errorMsg && (
                  <p className="text-[11px] text-destructive">{errorMsg}</p>
                )}
              </div>
            )
          })}
        </div>

        <div className="space-y-2">
          <button
            type="button"
            role="switch"
            aria-checked={autoSwitch}
            onClick={() => setAutoSwitch((prev) => !prev)}
            className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40"
          >
            <div>
              <p className="text-sm font-medium text-foreground">
                Auto-switch mode
              </p>
              <p className="text-xs text-muted-foreground">
                Move automatically between Focus and breaks when a session ends
              </p>
            </div>
            <span
              aria-hidden="true"
              className={cn(
                "ml-3 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                autoSwitch ? "bg-primary" : "bg-muted"
              )}
            >
              <span
                className={cn(
                  "size-5 rounded-full bg-background shadow-xs transition-transform",
                  autoSwitch ? "translate-x-5" : "translate-x-0"
                )}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40"
          >
            <div>
              <p className="text-sm font-medium text-foreground">
                Completion sound
              </p>
              <p className="text-xs text-muted-foreground">
                Play a soft chime when a session finishes
              </p>
            </div>
            <span
              aria-hidden="true"
              className={cn(
                "ml-3 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                soundEnabled ? "bg-primary" : "bg-muted"
              )}
            >
              <span
                className={cn(
                  "size-5 rounded-full bg-background shadow-xs transition-transform",
                  soundEnabled ? "translate-x-5" : "translate-x-0"
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="min-h-11 rounded-xl px-4"
        >
          Cancel
        </Button>
        <Button type="submit" className="min-h-11 rounded-xl px-4">
          Save settings
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Dialog for configuring Focus, Short break, and Sleep/Long break durations and alerts.
 */
export function TimerSettingsDialog({
  open,
  sessionKey,
  settings,
  onOpenChange,
  onSave,
}: TimerSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <TimerSettingsBody
          key={sessionKey}
          settings={settings}
          onClose={() => onOpenChange(false)}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  )
}
