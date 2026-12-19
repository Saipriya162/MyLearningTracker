"use client"

import { useState, useSyncExternalStore } from "react"
import { BarChart3 } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { MonthlyActivityPoint, WeeklyActivityPoint } from "@/lib/types"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface StudyTrendsChartProps {
  weeklyData: WeeklyActivityPoint[]
  monthlyData: MonthlyActivityPoint[]
}

type TrendRange = "weekly" | "monthly"

interface TrendTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{
    payload?: WeeklyActivityPoint | MonthlyActivityPoint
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

function TrendTooltip({ active, payload }: TrendTooltipProps) {
  const item = payload?.[0]?.payload
  if (!active || !item) return null

  const title = "dayLabel" in item ? `${item.dayLabel} · ${item.date}` : item.label

  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{title}</p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {item.minutes} min · {item.sessionsCount}{" "}
        {item.sessionsCount === 1 ? "session" : "sessions"}
      </p>
    </div>
  )
}

/**
 * Interactive Weekly and Monthly focus minutes charts styled with CSS variables for both themes.
 */
export function StudyTrendsChart({
  weeklyData,
  monthlyData,
}: StudyTrendsChartProps) {
  const mounted = useIsMounted()
  const [range, setRange] = useState<TrendRange>("weekly")

  const weeklyMinutes = weeklyData.reduce((sum, item) => sum + item.minutes, 0)
  const monthlyMinutes = monthlyData.reduce(
    (sum, item) => sum + item.minutes,
    0
  )
  const activeMinutes = range === "weekly" ? weeklyMinutes : monthlyMinutes
  const activeHours = Math.round((activeMinutes / 60) * 10) / 10

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="flex flex-col gap-4 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BarChart3 className="size-4" />
            </span>
            <span>Focus Time Trends</span>
          </CardTitle>
          <CardDescription>
            {activeMinutes > 0
              ? `${activeHours} hours (${activeMinutes} min) over the last ${range === "weekly" ? "7 days" : "30 days"}`
              : "No focus sessions recorded in this period"}
          </CardDescription>
        </div>

        <CardAction className="self-start sm:self-auto">
          <Tabs
            value={range}
            onValueChange={(value) => {
              if (value === "weekly" || value === "monthly") {
                setRange(value)
              }
            }}
          >
            <TabsList className="h-auto rounded-xl p-1">
              <TabsTrigger value="weekly" className="min-h-11 rounded-lg px-3.5">
                Weekly
              </TabsTrigger>
              <TabsTrigger value="monthly" className="min-h-11 rounded-lg px-3.5">
                Monthly
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>

      <CardContent className="pt-1">
        {activeMinutes === 0 ? (
          <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No study activity logged in this period yet.
          </div>
        ) : !mounted ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : range === "weekly" ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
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
                  content={<TrendTooltip />}
                />
                <Bar
                  dataKey="minutes"
                  fill="var(--primary)"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={4}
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
                  cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                  content={<TrendTooltip />}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  fill="var(--accent)"
                  fillOpacity={0.18}
                  activeDot={{
                    r: 5,
                    fill: "var(--accent)",
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
