"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { ArrowRight, BarChart3 } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { WeeklyActivityPoint } from "@/lib/types"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface WeeklyActivityChartProps {
  data: WeeklyActivityPoint[]
  error?: string | null
}

interface ChartTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{
    value?: number
    payload?: WeeklyActivityPoint
  }>
}

const emptySubscribe = () => () => {}

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  const entry = payload?.[0]?.payload
  if (!active || !entry) return null

  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">
        {entry.dayLabel} ({entry.date})
      </p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {entry.minutes} min · {entry.sessionsCount}{" "}
        {entry.sessionsCount === 1 ? "session" : "sessions"}
      </p>
    </div>
  )
}

/**
 * 7-day focus activity bar chart powered by Recharts and theme CSS variables.
 */
export function WeeklyActivityChart({
  data,
  error = null,
}: WeeklyActivityChartProps) {
  const mounted = useIsMounted()

  const totalMinutes = data.reduce((sum, day) => sum + day.minutes, 0)
  const hasActivity = totalMinutes > 0

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <BarChart3 className="size-4" />
          </span>
          <span>Weekly Activity</span>
        </CardTitle>
        <CardDescription>
          {error
            ? "Unable to load weekly activity"
            : hasActivity
              ? `${totalMinutes} focus minutes in the last 7 days`
              : "Focus minutes across the past 7 days"}
        </CardDescription>
        <CardAction>
          <Button
            nativeButton={false}
            variant="ghost"
            className="min-h-11 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground"
            render={<Link href="/analytics" />}
          >
            <span>Analytics</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="pt-1">
        {error ? (
          <div className="flex h-60 flex-col">
            <DataErrorCard compact description={error} />
          </div>
        ) : !hasActivity ? (
          <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No focus minutes recorded this week yet. Complete a session to see your trend.
            </p>
            <Button
              nativeButton={false}
              variant="outline"
              className="min-h-11 rounded-xl px-4"
              render={<Link href="/planner" />}
            >
              <span>Log focus time</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : !mounted ? (
          <div className="flex h-60 flex-col justify-end gap-3 pt-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <div className="grid grid-cols-7 gap-3">
              {data.map((day) => (
                <Skeleton key={day.date} className="h-3 rounded-md" />
              ))}
            </div>
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="dayLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  width={48}
                  unit="m"
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                  content={<ChartTooltip />}
                />
                <Bar
                  dataKey="minutes"
                  fill="var(--primary)"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
