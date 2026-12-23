import Link from "next/link"
import { ArrowRight, CalendarDays, Flame, Trophy } from "lucide-react"
import type { StreakSummary } from "@/lib/types"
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

interface StreakCardProps {
  summary: StreakSummary
  error?: string | null
}

/**
 * Displays current and longest study streaks using the blue --streak theme token.
 */
export function StreakCard({ summary, error = null }: StreakCardProps) {
  const hasStreak = summary.currentStreak > 0

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-streak/15 text-streak">
            <Flame className="size-4" />
          </span>
          <span>Study Streak</span>
        </CardTitle>
        <CardDescription>Consistency across the last 30 days</CardDescription>
        {!error && (
          <CardAction>
            <Badge
              variant="secondary"
              className="bg-streak/15 text-streak"
            >
              {hasStreak ? "Active" : "Paused"}
            </Badge>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-1">
        {error ? (
          <DataErrorCard compact description={error} />
        ) : hasStreak ? (
          <>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                {summary.currentStreak}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {summary.currentStreak === 1 ? "day in a row" : "days in a row"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/60 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Trophy className="size-3.5 text-streak" />
                  <span>Best run</span>
                </div>
                <p className="mt-1 font-heading text-lg font-semibold text-foreground tabular-nums">
                  {summary.longestStreak}d
                </p>
              </div>

              <div className="rounded-xl bg-muted/60 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5 text-accent" />
                  <span>30d active</span>
                </div>
                <p className="mt-1 font-heading text-lg font-semibold text-foreground tabular-nums">
                  {summary.activeDaysLast30}/30
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-start justify-center gap-3 py-2">
            <p className="text-sm text-muted-foreground">
              No active streak yet. Complete one focus session to ignite your streak.
            </p>
            <Button
              nativeButton={false}
              variant="outline"
              className="min-h-11 rounded-xl px-4"
              render={<Link href="/planner" />}
            >
              <span>Start a focus session</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        )}

        {!error && (
          <Button
            nativeButton={false}
            variant="ghost"
            className="min-h-11 w-full justify-between rounded-xl px-3 text-sm text-muted-foreground hover:text-foreground"
            render={<Link href="/streaks" />}
          >
            <span>View streak calendar</span>
            <ArrowRight className="size-4" />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
