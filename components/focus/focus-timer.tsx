"use client"

import { useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Settings2,
  Timer,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import { cn } from "cn"
import { TIMER_MODE_META, TIMER_MODE_ORDER, formatCountdown } from "@/lib/focus-timer"
import { useFocusTimer } from "@/components/focus/focus-timer-provider"
import { TimerSettingsDialog } from "@/components/focus/timer-settings-dialog"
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
import { ProgressRing } from "@/components/ui/progress-ring"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * Reusable FocusTimer card supporting Focus, Short break, and Sleep/Long break modes.
 */
export function FocusTimer() {
  const {
    mode,
    status,
    remainingSeconds,
    totalSecondsForMode,
    settings,
    selectedTopicId,
    sessions,
    topics,
    isLoadingSessions,
    sessionsError,
    saveError,
    lastCompletedMessage,
    start,
    pause,
    reset,
    selectMode,
    setSelectedTopicId,
    updateSettings,
    retryLoadSessions,
    dismissCompletedMessage,
    dismissSaveError,
  } = useFocusTimer()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsKey, setSettingsKey] = useState(0)

  const modeMeta = TIMER_MODE_META[mode]
  const elapsedSeconds = Math.max(0, totalSecondsForMode - remainingSeconds)
  const recentSessions = sessions.slice(-3).reverse()
  const topicTitleById = new Map(topics.map((t) => [t.id, t.title]))

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Timer className="size-4" />
          </span>
          <span>Focus Timer</span>
        </CardTitle>
        <CardDescription>{modeMeta.description}</CardDescription>
        <CardAction className="flex items-center gap-1">
          <Badge variant="secondary" className={modeMeta.badgeClassName}>
            {status === "running"
              ? "Running"
              : status === "paused"
                ? "Paused"
                : "Ready"}
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setSettingsKey((prev) => prev + 1)
              setSettingsOpen(true)
            }}
            className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
            aria-label="Configure timer durations"
          >
            <Settings2 className="size-4" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-5 pt-1">
        <div
          role="tablist"
          aria-label="Timer mode"
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-muted p-1"
        >
          {TIMER_MODE_ORDER.map((modeOption) => {
            const active = mode === modeOption
            return (
              <button
                key={modeOption}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectMode(modeOption)}
                className={cn(
                  "min-h-11 rounded-lg px-2 text-xs font-medium transition-colors duration-150 sm:text-sm",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {TIMER_MODE_META[modeOption].shortLabel} (
                {settings.durations[modeOption]}m)
              </button>
            )
          })}
        </div>

        <div className="flex flex-col items-center gap-3 py-1">
          <ProgressRing
            value={elapsedSeconds}
            max={totalSecondsForMode}
            size={164}
            strokeWidth={12}
            label={formatCountdown(remainingSeconds)}
            sublabel={modeMeta.label}
            indicatorClassName={modeMeta.ringClassName}
          />

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {settings.soundEnabled ? (
              <Volume2 className="size-3.5 text-accent" />
            ) : (
              <VolumeX className="size-3.5" />
            )}
            <span>
              {settings.autoSwitch ? "Auto-switch on" : "Manual switch"}
            </span>
          </div>
        </div>

        {mode === "focus" && topics.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="focus-timer-topic"
              className="block text-xs font-medium text-muted-foreground"
            >
              Focusing on
            </label>
            <select
              id="focus-timer-topic"
              value={selectedTopicId ?? ""}
              onChange={(e) =>
                setSelectedTopicId(e.target.value ? e.target.value : null)
              }
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">General study</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-3">
          {status === "running" ? (
            <Button
              type="button"
              onClick={pause}
              className="min-h-11 flex-1 gap-2 rounded-xl"
            >
              <Pause className="size-4" />
              <span>Pause</span>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={start}
              className="min-h-11 flex-1 gap-2 rounded-xl"
            >
              <Play className="size-4" />
              <span>{status === "paused" ? "Resume" : "Start"}</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={reset}
            className="min-h-11 gap-2 rounded-xl px-4"
            aria-label="Reset timer"
          >
            <RotateCcw className="size-4" />
            <span>Reset</span>
          </Button>
        </div>

        {saveError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{saveError}</span>
            </div>
            <button
              type="button"
              onClick={dismissSaveError}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
              aria-label="Dismiss error"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {lastCompletedMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-xs text-foreground"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              <span>{lastCompletedMessage}</span>
            </div>
            <button
              type="button"
              onClick={dismissCompletedMessage}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        <div className="space-y-2 border-t border-border/70 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Recent sessions</span>
            <span className="text-muted-foreground tabular-nums">
              {isLoadingSessions ? "Loading..." : `${sessions.length} logged`}
            </span>
          </div>

          {isLoadingSessions ? (
            <div className="space-y-1.5" aria-busy="true" aria-label="Loading focus sessions">
              <Skeleton className="h-7 w-full rounded-lg" />
              <Skeleton className="h-7 w-full rounded-lg" />
              <Skeleton className="h-7 w-full rounded-lg" />
            </div>
          ) : sessionsError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
            >
              <div className="flex min-w-0 items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span className="truncate">{sessionsError}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retryLoadSessions}
                className="min-h-8 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs"
              >
                <RefreshCw className="size-3" />
                <span>Retry</span>
              </Button>
            </div>
          ) : recentSessions.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-3 text-center text-xs text-muted-foreground">
              No focus sessions logged yet. Complete a timer block to log your first session.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {recentSessions.map((session) => {
                const sessionMeta = TIMER_MODE_META[session.type]
                const topicLabel = session.topicId
                  ? topicTitleById.get(session.topicId)
                  : null

                return (
                  <li
                    key={session.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate text-foreground">
                      {topicLabel ?? sessionMeta.label}
                    </span>
                    <span className="shrink-0 font-medium text-muted-foreground tabular-nums">
                      {session.minutes}m
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </CardContent>

      <TimerSettingsDialog
        open={settingsOpen}
        sessionKey={settingsKey}
        settings={settings}
        onOpenChange={setSettingsOpen}
        onSave={updateSettings}
      />
    </Card>
  )
}
