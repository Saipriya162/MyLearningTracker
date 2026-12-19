"use client"

import { CheckCheck, Clock } from "lucide-react"
import type { DailyPlanSummary } from "@/lib/planner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ProgressRing } from "@/components/ui/progress-ring"

interface DailyProgressCardProps {
  dayLabel: string
  summary: DailyPlanSummary
}

/**
 * Displays a circular daily task completion ring and planned vs completed minutes.
 */
export function DailyProgressCard({
  dayLabel,
  summary,
}: DailyProgressCardProps) {
  const percent =
    summary.totalTasks > 0
      ? Math.round((summary.completedTasks / summary.totalTasks) * 100)
      : 0

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="text-base font-semibold">Daily Progress</CardTitle>
        <CardDescription>{dayLabel}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-5 pt-1">
        <ProgressRing
          value={summary.completedTasks}
          max={summary.totalTasks > 0 ? summary.totalTasks : 1}
          size={136}
          strokeWidth={12}
          label={`${percent}%`}
          sublabel={
            summary.totalTasks === 0
              ? "No tasks"
              : `${summary.completedTasks}/${summary.totalTasks} done`
          }
          indicatorClassName={
            summary.totalTasks > 0 &&
            summary.completedTasks === summary.totalTasks
              ? "stroke-success"
              : "stroke-primary"
          }
        />

        <div className="grid w-full grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCheck className="size-3.5 text-success" />
              <span>Completed</span>
            </div>
            <p className="mt-1 font-heading text-lg font-semibold text-foreground tabular-nums">
              {summary.completedMinutes}m
            </p>
          </div>

          <div className="rounded-xl bg-muted/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              <span>Planned</span>
            </div>
            <p className="mt-1 font-heading text-lg font-semibold text-foreground tabular-nums">
              {summary.totalMinutes}m
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
