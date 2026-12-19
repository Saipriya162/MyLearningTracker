"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Circle, ListTodo } from "lucide-react"
import { cn } from "cn"
import type { TodayTaskPreview } from "@/lib/types"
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
}

/**
 * Interactive preview of today's planner tasks with local check-off and empty state.
 */
export function TodayTasksCard({ initialTasks }: TodayTasksCardProps) {
  const [tasks, setTasks] = useState<TodayTaskPreview[]>(initialTasks)

  const completedCount = tasks.filter((task) => task.done).length

  function toggleTask(taskId: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      )
    )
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
          {tasks.length === 0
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
        {tasks.length === 0 ? (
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
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={task.done}
                  className={cn(
                    "flex min-h-11 w-full items-start gap-3 rounded-xl border border-border/70 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60",
                    task.done && "bg-muted/40"
                  )}
                >
                  {task.done ? (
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
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
