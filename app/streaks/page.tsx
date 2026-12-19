import { CalendarDays, Flame, ShieldCheck, Trophy } from "lucide-react"
import { MOCK_FOCUS_SESSIONS } from "@/lib/mock-data"
import { getActivityHeatmap } from "@/lib/analytics"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"
import { ActivityHeatmap } from "@/components/streaks/activity-heatmap"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function StreaksPage() {
  const streakSummary = getStreakSummary(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE
  )
  const heatmapData = getActivityHeatmap(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE,
    14
  )

  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Consistency &amp; Streaks
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Track your active streak, best run, and daily study cadence across
          recent weeks.
        </p>
      </section>

      <section
        aria-label="Streak metrics"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-streak/15 text-streak">
                <Flame className="size-4" />
              </span>
              <span>Current Streak</span>
            </CardTitle>
            <CardDescription>Consecutive study days</CardDescription>
            <CardAction>
              <Badge
                variant="secondary"
                className="bg-streak/15 text-streak-foreground dark:text-streak"
              >
                {streakSummary.currentStreak > 0 ? "Active" : "Paused"}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-1">
            <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
              {streakSummary.currentStreak}{" "}
              <span className="text-base font-medium text-muted-foreground">
                {streakSummary.currentStreak === 1 ? "day" : "days"}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Trophy className="size-4" />
              </span>
              <span>Longest Streak</span>
            </CardTitle>
            <CardDescription>Best unbroken record</CardDescription>
          </CardHeader>
          <CardContent className="pt-1">
            <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
              {streakSummary.longestStreak}{" "}
              <span className="text-base font-medium text-muted-foreground">
                {streakSummary.longestStreak === 1 ? "day" : "days"}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl p-6 shadow-sm sm:col-span-2 lg:col-span-1 [--card-spacing:0px]">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <CalendarDays className="size-4" />
              </span>
              <span>30-Day Consistency</span>
            </CardTitle>
            <CardDescription>Active study days recently</CardDescription>
            <CardAction>
              <Badge variant="outline" className="gap-1">
                <ShieldCheck className="size-3 text-accent" />
                <span>2 freeze days</span>
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-1">
            <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
              {streakSummary.activeDaysLast30}
              <span className="text-base font-medium text-muted-foreground">
                /30 days
              </span>
            </p>
          </CardContent>
        </Card>
      </section>

      <ActivityHeatmap data={heatmapData} />
    </div>
  )
}
