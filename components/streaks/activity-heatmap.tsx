"use client"

import { Flame } from "lucide-react"
import { cn } from "cn"
import type { ActivityHeatmapData, HeatmapIntensity } from "@/lib/types"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ActivityHeatmapProps {
  data: ActivityHeatmapData
}

const INTENSITY_CLASSES: Record<HeatmapIntensity, string> = {
  0: "bg-muted/70 border border-border/60",
  1: "bg-primary/20 border border-primary/25",
  2: "bg-primary/45 border border-primary/35",
  3: "bg-primary/70 border border-primary/50",
  4: "bg-primary border border-primary/60",
}

const WEEKDAY_ROW_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]

/**
 * GitHub-style activity heatmap showing daily study focus intensity across weeks.
 */
export function ActivityHeatmap({ data }: ActivityHeatmapProps) {
  const totalHours = Math.round((data.totalMinutes / 60) * 10) / 10

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Flame className="size-4" />
          </span>
          <span>Study Activity Heatmap</span>
        </CardTitle>
        <CardDescription>
          {data.activeDays > 0
            ? `${totalHours} hours (${data.totalMinutes} min) across ${data.activeDays} active days`
            : "No focus activity logged in this window yet"}
        </CardDescription>
        <CardAction>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as HeatmapIntensity[]).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={cn("size-3 rounded-[3px]", INTENSITY_CLASSES[level])}
              />
            ))}
            <span>More</span>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="pt-1">
        {data.activeDays === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Complete a focus block on the Planner to light up your activity
            calendar.
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="inline-flex flex-col gap-2">
              {/* Month labels row */}
              <div className="flex items-center gap-1.5 pl-9">
                {data.weeks.map((week) => (
                  <div
                    key={week.weekStartDate}
                    className="w-4 shrink-0 text-[11px] font-medium text-muted-foreground sm:w-5"
                  >
                    {week.monthLabel ?? ""}
                  </div>
                ))}
              </div>

              {/* Weekday labels + columns */}
              <div className="flex gap-2">
                <div className="grid grid-rows-7 gap-1.5 pr-1 text-[11px] text-muted-foreground">
                  {WEEKDAY_ROW_LABELS.map((label, idx) => (
                    <span
                      key={idx}
                      className="flex h-4 items-center leading-none sm:h-5"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div
                  role="grid"
                  aria-label="Daily focus heatmap"
                  className="flex gap-1.5"
                >
                  {data.weeks.map((week) => (
                    <div
                      key={week.weekStartDate}
                      role="row"
                      className="grid grid-rows-7 gap-1.5"
                    >
                      {week.days.map((day) => {
                        if (day.isFuture) {
                          return (
                            <span
                              key={day.date}
                              aria-hidden="true"
                              className="size-4 sm:size-5"
                            />
                          )
                        }

                        const label = `${day.formattedDate}: ${day.minutes} min (${day.sessionsCount} ${day.sessionsCount === 1 ? "session" : "sessions"})`

                        return (
                          <Tooltip key={day.date}>
                            <TooltipTrigger
                              render={
                                <button
                                  type="button"
                                  aria-label={label}
                                  className={cn(
                                    "size-4 rounded-[4px] transition-transform duration-150 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-5",
                                    INTENSITY_CLASSES[day.intensity]
                                  )}
                                />
                              }
                            />
                            <TooltipContent side="top">
                              <span className="font-medium">
                                {day.formattedDate}
                              </span>
                              <span className="text-background/80">
                                · {day.minutes}m ({day.sessionsCount})
                              </span>
                            </TooltipContent>
                          </Tooltip>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
