"use client"

import { useSyncExternalStore } from "react"
import { BookOpen } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { TopicHoursPoint } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface TopicHoursChartProps {
  data: TopicHoursPoint[]
}

interface TopicTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{
    payload?: TopicHoursPoint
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

function TopicTooltip({ active, payload }: TopicTooltipProps) {
  const item = payload?.[0]?.payload
  if (!active || !item) return null

  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{item.topicTitle}</p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {item.hours} hrs ({item.minutes} min · {item.percent}%)
      </p>
    </div>
  )
}

/**
 * Horizontal Recharts bar chart and breakdown showing focus hours spent per topic.
 */
export function TopicHoursChart({ data }: TopicHoursChartProps) {
  const mounted = useIsMounted()

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <BookOpen className="size-4" />
          </span>
          <span>Hours per Topic</span>
        </CardTitle>
        <CardDescription>
          Focus time distribution across your study subjects
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-1">
        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Log focus sessions linked to a topic to see your hours breakdown.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {!mounted ? (
                <Skeleton className="h-64 w-full rounded-xl" />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                    >
                      <CartesianGrid
                        horizontal={false}
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        type="number"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                        unit="h"
                      />
                      <YAxis
                        type="category"
                        dataKey="topicTitle"
                        axisLine={false}
                        tickLine={false}
                        width={145}
                        tick={{ fill: "var(--foreground)", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                        content={<TopicTooltip />}
                      />
                      <Bar
                        dataKey="hours"
                        fill="var(--accent)"
                        radius={[0, 8, 8, 0]}
                        maxBarSize={28}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="space-y-2.5 lg:col-span-5">
              {data.map((item) => (
                <div
                  key={item.topicId}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted/45 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.topicTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.category} · {item.minutes} min
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="secondary" className="tabular-nums">
                      {item.hours}h
                    </Badge>
                    <span className="w-9 text-right text-xs font-medium text-muted-foreground tabular-nums">
                      {item.percent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
