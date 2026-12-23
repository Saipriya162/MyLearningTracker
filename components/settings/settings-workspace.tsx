"use client"

import * as React from "react"
import { useState, useSyncExternalStore } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Loader2,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Timer,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "cn"
import {
  DEFAULT_TIMER_DURATIONS,
  type DurationFormErrors,
  type DurationFormValues,
  TIMER_MODE_META,
  TIMER_MODE_ORDER,
  validateTimerDurations,
} from "@/lib/focus-timer"
import { useProfile } from "@/components/profile/profile-provider"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

const emptySubscribe = () => () => {}

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

/**
 * Settings workspace for theme mode and Supabase-backed Focus Timer duration/behavior preferences.
 */
export function SettingsWorkspace() {
  const mounted = useIsMounted()
  const { theme, setTheme } = useTheme()
  const {
    timerSettings,
    isLoading,
    loadError,
    retryLoadProfile,
    saveTimerSettings,
  } = useProfile()

  const [durationsDraft, setDurationsDraft] =
    useState<DurationFormValues | null>(null)
  const [autoSwitchDraft, setAutoSwitchDraft] = useState<boolean | null>(null)
  const [soundEnabledDraft, setSoundEnabledDraft] = useState<boolean | null>(
    null
  )
  const [errors, setErrors] = useState<DurationFormErrors>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const durations: DurationFormValues = durationsDraft ?? {
    focus: String(timerSettings.durations.focus),
    short_break: String(timerSettings.durations.short_break),
    long_break: String(timerSettings.durations.long_break),
  }
  const autoSwitch = autoSwitchDraft ?? timerSettings.autoSwitch
  const soundEnabled = soundEnabledDraft ?? timerSettings.soundEnabled

  async function handleSaveTimerSettings(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    const validation = validateTimerDurations(durations)
    if (!validation.isValid || !validation.durations) {
      setErrors(validation.errors)
      setSavedNotice(null)
      setSaveError(null)
      return
    }

    setIsSaving(true)
    setSaveError(null)
    setSavedNotice(null)
    const error = await saveTimerSettings({
      durations: validation.durations,
      autoSwitch,
      soundEnabled,
    })
    setIsSaving(false)

    if (error !== null) {
      setSaveError(error)
      return
    }

    setDurationsDraft(null)
    setAutoSwitchDraft(null)
    setSoundEnabledDraft(null)
    setErrors({})
    setSavedNotice("Focus timer preferences updated.")
  }

  async function handleResetDefaults() {
    setIsSaving(true)
    setSaveError(null)
    setSavedNotice(null)
    setErrors({})

    const error = await saveTimerSettings({
      durations: DEFAULT_TIMER_DURATIONS,
      autoSwitch: true,
      soundEnabled: true,
    })
    setIsSaving(false)

    if (error !== null) {
      setSaveError(error)
      return
    }

    setDurationsDraft(null)
    setAutoSwitchDraft(null)
    setSoundEnabledDraft(null)
    setSavedNotice("Restored default timer durations (25 / 5 / 20 min).")
  }

  return (
    <div className="space-y-6">
      {/* Appearance Card */}
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-5">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Palette className="size-4" />
            </span>
            <span>Appearance</span>
          </CardTitle>
          <CardDescription>
            Choose how My Learning Tracker looks across light and dark modes
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-1">
          <div
            role="radiogroup"
            aria-label="Color theme"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon
              const active = mounted && (theme ?? "system") === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "flex min-h-11 items-center justify-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium transition-colors duration-150",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Focus Timer Preferences Card */}
      {loadError !== null ? (
        <DataErrorCard
          title="Could not load Focus Timer preferences"
          description={loadError}
          onRetry={retryLoadProfile}
        />
      ) : (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardHeader className="pb-5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <Timer className="size-4" />
              </span>
              <span>Focus Timer Defaults</span>
            </CardTitle>
            <CardDescription>
              Customize session lengths and completion behavior for the Planner
              and floating timer
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-1">
            {isLoading ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Skeleton className="h-16 rounded-xl" />
                  <Skeleton className="h-16 rounded-xl" />
                  <Skeleton className="h-16 rounded-xl" />
                </div>
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : (
              <form
                onSubmit={handleSaveTimerSettings}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {TIMER_MODE_ORDER.map((mode) => {
                    const inputId = `settings-timer-${mode}`
                    const errorMsg = errors[mode]
                    return (
                      <div key={mode} className="space-y-1.5">
                        <label
                          htmlFor={inputId}
                          className="block text-sm font-medium text-foreground"
                        >
                          {TIMER_MODE_META[mode].label} (min)
                        </label>
                        <Input
                          id={inputId}
                          type="number"
                          min={1}
                          max={180}
                          step={1}
                          inputMode="numeric"
                          disabled={isSaving}
                          value={durations[mode]}
                          onChange={(e) => {
                            const value = e.target.value
                            setDurationsDraft({
                              ...durations,
                              [mode]: value,
                            })
                            if (errorMsg) {
                              setErrors((prev) => ({
                                ...prev,
                                [mode]: undefined,
                              }))
                            }
                            if (savedNotice) setSavedNotice(null)
                            if (saveError) setSaveError(null)
                          }}
                          aria-invalid={Boolean(errorMsg)}
                          className="h-11 rounded-xl"
                        />
                        {errorMsg && (
                          <p className="text-xs text-destructive">{errorMsg}</p>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoSwitch}
                    disabled={isSaving}
                    onClick={() => {
                      setAutoSwitchDraft(!autoSwitch)
                      setSavedNotice(null)
                      setSaveError(null)
                    }}
                    className="flex min-h-11 items-center justify-between rounded-xl border border-border px-4 py-3 text-left transition-colors hover:bg-muted/40 disabled:opacity-60"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Auto-switch mode
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Advance between focus and breaks automatically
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
                    disabled={isSaving}
                    onClick={() => {
                      setSoundEnabledDraft(!soundEnabled)
                      setSavedNotice(null)
                      setSaveError(null)
                    }}
                    className="flex min-h-11 items-center justify-between rounded-xl border border-border px-4 py-3 text-left transition-colors hover:bg-muted/40 disabled:opacity-60"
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

                {saveError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{saveError}</span>
                  </div>
                )}

                {savedNotice && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs text-foreground"
                  >
                    <CheckCircle2 className="size-4 shrink-0 text-success" />
                    <span>{savedNotice}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    onClick={handleResetDefaults}
                    className="min-h-11 gap-2 rounded-xl px-4"
                  >
                    <RotateCcw className="size-4" />
                    <span>Reset defaults</span>
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-11 gap-2 rounded-xl px-5"
                  >
                    {isSaving && <Loader2 className="size-4 animate-spin" />}
                    <span>
                      {isSaving ? "Saving..." : "Save preferences"}
                    </span>
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* Workspace Data Mode Card */}
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Database className="size-4" />
              </span>
              <span>Data &amp; Sync</span>
            </CardTitle>
            <Badge variant="secondary">Local mock mode</Badge>
          </div>
          <CardDescription>
            Currently running with local sample data and browser storage.
            Supabase authentication and Postgres sync will connect here in a
            future step.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
