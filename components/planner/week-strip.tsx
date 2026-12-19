"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"
import type { WeekDayInfo } from "@/lib/planner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface WeekStripProps {
  weekRangeLabel: string
  days: WeekDayInfo[]
  selectedDate: string
  onSelectDate: (date: string) => void
  onPrevWeek: () => void
  onNextWeek: () => void
  onJumpToday: () => void
}

/**
 * Responsive 7-day week strip date selector with previous/next week navigation.
 */
export function WeekStrip({
  weekRangeLabel,
  days,
  selectedDate,
  onSelectDate,
  onPrevWeek,
  onNextWeek,
  onJumpToday,
}: WeekStripProps) {
  return (
    <Card className="rounded-2xl p-5 shadow-sm sm:p-6 [--card-spacing:0px]">
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-heading text-sm font-semibold text-foreground sm:text-base">
            {weekRangeLabel}
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onPrevWeek}
              className="size-11 rounded-xl"
              aria-label="Previous week"
            >
              <ChevronLeft className="size-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onJumpToday}
              className="min-h-11 rounded-xl px-3.5 text-sm"
            >
              Today
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onNextWeek}
              className="size-11 rounded-xl"
              aria-label="Next week"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div
          role="listbox"
          aria-label="Select a day"
          className="grid grid-cols-7 gap-1.5 sm:gap-2"
        >
          {days.map((day) => {
            const isSelected = day.date === selectedDate
            const hasTasks = day.totalTasks > 0
            const allDone = hasTasks && day.completedTasks === day.totalTasks

            return (
              <button
                key={day.date}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectDate(day.date)}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center transition-colors duration-150",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : day.isToday
                      ? "border-primary/40 bg-primary/5 text-foreground hover:bg-primary/10"
                      : "border-transparent bg-muted/40 text-foreground hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-medium uppercase",
                    isSelected
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground"
                  )}
                >
                  {day.weekdayShort}
                </span>

                <span className="font-heading text-base font-semibold tabular-nums">
                  {day.dayNumber}
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    !hasTasks
                      ? "bg-transparent"
                      : isSelected
                        ? "bg-primary-foreground"
                        : allDone
                          ? "bg-success"
                          : "bg-primary"
                  )}
                />
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
