"use client"

import { useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  ListTodo,
  Loader2,
} from "lucide-react"
import { cn } from "cn"
import type { TodayTaskPreview } from "@/lib/types"
import { togglePlannerTaskDoneAction } from "@/app/planner/actions"
import { useEconomy } from "@/components/companion/economy-provider"
import { DataErrorCard } from "@/components/shared/data-error-card"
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

interface TodayTasksCardProps {
  initialTasks: TodayTaskPreview[]
  error?: string | null
}

/**
 * Interactive preview of today's planner tasks synced to Supabase with empty and error states.
 */
export function TodayTasksCard({
  initialTasks,
  error = null,
}: TodayTasksCardProps) {
  const { awardTaskCompletion } = useEconomy()
  const [tasks, setTasks] = useState<TodayTaskPreview[]>(initialTasks)
  const [togglingTaskIds, setTogglingTaskIds] = useState<string[]>([])
  const [actionError, setActionError] = useState<string | null>(null)

  const completedCount = tasks.filter((task) => task.done).length

  async function toggleTask(taskId: string) {
    if (togglingTaskIds.includes(taskId)) return
    const target = tasks.find((task) => task.id === taskId)
    if (!target) return

    const nextDone = !target.done
    setActionError(null)
    setTogglingTaskIds((prev) => [...prev, taskId])

    try {
      const result = await togglePlannerTaskDoneAction(taskId, nextDone)
      if (result.error || !result.data) {
        setActionError(
          result.error ?? "Could not update this task's status. Please try again."
        )
        return
      }

      if (nextDone) {
        awardTaskCompletion(result.data.id, result.data.title)
      }

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, done: result.data.done } : task
        )
      )
    } catch {
      setActionError("Could not update this task's status. Please try again.")
    } finally {
      setTogglingTaskIds((prev) => prev.filter((id) => id !== taskId))
    }
  }

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ListTodo className="size-4" />
          </span>
          <span>Today&apos;s Plan</span>
        </CardTitle>
        <CardDescription>
          {error
            ? "Unable to load today's tasks"
            : tasks.length === 0
              ? "No tasks scheduled for today"
              : `${completedCount} of ${tasks.length} completed`}
        </CardDescription>
        <CardAction>
          <Button
            nativeButton={false}
            variant="ghost"
            className="min-h-11 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground"
            render={<Link href="/planner" />}
          >
            <span>Open planner</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-1">
        {error ? (
          <DataErrorCard compact description={error} />
        ) : tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Your daily plan is clear. Add a study task to stay on track.
            </p>
            <Button
              nativeButton={false}
              variant="outline"
              className="min-h-11 rounded-xl px-4"
              render={<Link href="/planner" />}
            >
              <span>Plan today</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {actionError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <ul className="space-y-2">
              {tasks.map((task) => {
                const isToggling = togglingTaskIds.includes(task.id)
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => {
                        void toggleTask(task.id)
                      }}
                      disabled={isToggling}
                      aria-pressed={task.done}
                      className={cn(
                        "flex min-h-11 w-full items-start gap-3 rounded-xl border border-border/70 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60 disabled:opacity-60",
                        task.done && "bg-muted/40"
                      )}
                    >
                      {isToggling ? (
                        <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-muted-foreground" />
                      ) : task.done ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      ) : (
                        <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <p
                          className={cn(
                            "text-sm leading-snug font-medium text-foreground",
                            task.done && "text-muted-foreground line-through"
                          )}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          {task.topicTitle && (
                            <Badge variant="secondary" className="text-[11px]">
                              {task.topicTitle}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {task.minutesPlanned} min
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
