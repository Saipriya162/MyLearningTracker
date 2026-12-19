"use client"

import * as React from "react"
import { useState, useSyncExternalStore } from "react"
import {
  CheckCircle2,
  Database,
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
import { useFocusTimer } from "@/components/focus/focus-timer-provider"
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
 * Settings workspace for theme mode and global Focus Timer duration/behavior preferences.
 */
export function SettingsWorkspace() {
  const mounted = useIsMounted()
  const { theme, setTheme } = useTheme()
  const { settings, updateSettings } = useFocusTimer()

  const [durations, setDurations] = useState<DurationFormValues>(() => ({
    focus: String(settings.durations.focus),
    short_break: String(settings.durations.short_break),
    long_break: String(settings.durations.long_break),
  }))
  const [autoSwitch, setAutoSwitch] = useState(settings.autoSwitch)
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled)
  const [errors, setErrors] = useState<DurationFormErrors>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  function handleSaveTimerSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateTimerDurations(durations)
    if (!validation.isValid || !validation.durations) {
      setErrors(validation.errors)
      setSavedNotice(null)
      return
    }

    updateSettings({
      durations: validation.durations,
      autoSwitch,
      soundEnabled,
    })
    setErrors({})
    setSavedNotice("Focus timer preferences updated.")
  }

  function handleResetDefaults() {
    setDurations({
      focus: String(DEFAULT_TIMER_DURATIONS.focus),
      short_break: String(DEFAULT_TIMER_DURATIONS.short_break),
      long_break: String(DEFAULT_TIMER_DURATIONS.long_break),
    })
    setAutoSwitch(true)
    setSoundEnabled(true)
    setErrors({})
    updateSettings({
      durations: DEFAULT_TIMER_DURATIONS,
      autoSwitch: true,
      soundEnabled: true,
    })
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
                      value={durations[mode]}
                      onChange={(e) => {
                        const value = e.target.value
                        setDurations((prev) => ({ ...prev, [mode]: value }))
                        if (errorMsg) {
                          setErrors((prev) => ({ ...prev, [mode]: undefined }))
                        }
                        if (savedNotice) setSavedNotice(null)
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
                onClick={() => {
                  setAutoSwitch((prev) => !prev)
                  setSavedNotice(null)
                }}
                className="flex min-h-11 items-center justify-between rounded-xl border border-border px-4 py-3 text-left transition-colors hover:bg-muted/40"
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
                onClick={() => {
                  setSoundEnabled((prev) => !prev)
                  setSavedNotice(null)
                }}
                className="flex min-h-11 items-center justify-between rounded-xl border border-border px-4 py-3 text-left transition-colors hover:bg-muted/40"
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
                onClick={handleResetDefaults}
                className="min-h-11 gap-2 rounded-xl px-4"
              >
                <RotateCcw className="size-4" />
                <span>Reset defaults</span>
              </Button>
              <Button type="submit" className="min-h-11 rounded-xl px-5">
                Save preferences
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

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
