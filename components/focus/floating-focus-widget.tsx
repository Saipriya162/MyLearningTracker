"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  Square,
  Timer,
} from "lucide-react"
import { cn } from "cn"
import { TIMER_MODE_META, formatCountdown } from "@/lib/focus-timer"
import { useFocusTimer } from "@/components/focus/focus-timer-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

/**
 * Compact floating focus timer widget shown outside /planner only while a session is running or paused.
 */
export function FloatingFocusWidget() {
  const pathname = usePathname()
  const shouldReduceMotion = useReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const { mode, status, remainingSeconds, start, pause, reset } = useFocusTimer()

  const isSessionActive = status === "running" || status === "paused"
  const isPlannerRoute =
    pathname === "/planner" || pathname.startsWith("/planner/")
  const shouldShow = isSessionActive && !isPlannerRoute

  const modeMeta = TIMER_MODE_META[mode]
  const formattedTime = formatCountdown(remainingSeconds)

  function handleStop() {
    reset()
    setExpanded(false)
  }

  const motionProps = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, y: 12, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 12, scale: 0.96 },
        transition: { duration: 0.2, ease: "easeOut" as const },
      }

  return (
    <AnimatePresence onExitComplete={() => setExpanded(false)}>
      {shouldShow && (
        <motion.div
          key="floating-focus-widget"
          {...motionProps}
          className="fixed right-4 bottom-20 z-30 md:right-6 md:bottom-6"
        >
          {!expanded ? (
            <div className="flex items-center gap-1 rounded-2xl border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-left transition-colors hover:bg-muted/70"
                aria-label="Expand focus timer widget"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg",
                    status === "running"
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  <Timer className="size-3.5" />
                </span>
                <span className="font-heading text-sm font-semibold text-foreground tabular-nums">
                  {formattedTime}
                </span>
                <ChevronUp className="size-3.5 text-muted-foreground" />
              </button>

              <Button
                type="button"
                size="icon"
                variant={status === "running" ? "secondary" : "default"}
                onClick={status === "running" ? pause : start}
                className="size-11 rounded-xl"
                aria-label={
                  status === "running" ? "Pause timer" : "Resume timer"
                }
              >
                {status === "running" ? (
                  <Pause className="size-4" />
                ) : (
                  <Play className="size-4" />
                )}
              </Button>

              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={handleStop}
                className="size-11 rounded-xl"
                aria-label="Stop timer"
              >
                <Square className="size-3.5" />
              </Button>
            </div>
          ) : (
            <div className="w-72 rounded-2xl border border-border bg-card p-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className={modeMeta.badgeClassName}>
                    {modeMeta.shortLabel}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {status === "running" ? "Active" : "Paused"}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setExpanded(false)}
                  className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
                  aria-label="Minimize focus timer widget"
                >
                  <ChevronDown className="size-4" />
                </Button>
              </div>

              <p className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                {formattedTime}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <Button
                  type="button"
                  onClick={status === "running" ? pause : start}
                  className="min-h-11 flex-1 gap-1.5 rounded-xl"
                >
                  {status === "running" ? (
                    <>
                      <Pause className="size-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="size-4" />
                      <span>Resume</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleStop}
                  className="size-11 rounded-xl"
                  aria-label="Stop timer"
                >
                  <Square className="size-4" />
                </Button>

                <Button
                  nativeButton={false}
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-xl"
                  render={
                    <Link
                      href="/planner"
                      aria-label="Open full timer on Planner"
                    />
                  }
                >
                  <ExternalLink className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
