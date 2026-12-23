import Link from "next/link"
import { ArrowRight, Clock } from "lucide-react"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { ProgressRing } from "@/components/ui/progress-ring"
import { Button } from "@/components/ui/button"

interface FocusProgressCardProps {
  minutesToday: number
  dailyTargetMinutes: number
  hasAnySessions?: boolean
  error?: string | null
}

/**
 * Displays today's focus minutes inside an animated ProgressRing with empty and error states.
 */
export function FocusProgressCard({
  minutesToday,
  dailyTargetMinutes,
  hasAnySessions = true,
  error = null,
}: FocusProgressCardProps) {
  const safeTarget = dailyTargetMinutes > 0 ? dailyTargetMinutes : 90
  const percent = Math.min(100, Math.round((minutesToday / safeTarget) * 100))
  const remaining = Math.max(0, safeTarget - minutesToday)

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Clock className="size-4" />
          </span>
          <span>Today&apos;s Focus</span>
        </CardTitle>
        <CardDescription>Daily goal: {safeTarget} min</CardDescription>
        {!error && (
          <CardAction>
            <span className="text-xs font-medium text-primary tabular-nums">
              {percent}%
            </span>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col items-center justify-between gap-5 pt-1">
        {error ? (
          <DataErrorCard compact description={error} />
        ) : (
          <>
            <ProgressRing
              value={minutesToday}
              max={safeTarget}
              label={`${minutesToday}m`}
              sublabel={`of ${safeTarget}m`}
              indicatorClassName={
                minutesToday >= safeTarget ? "stroke-success" : "stroke-primary"
              }
            />

            {minutesToday === 0 ? (
              <div className="flex w-full flex-col items-center gap-2 text-center">
                <p className="text-sm text-muted-foreground">
                  {hasAnySessions
                    ? "No focus sessions logged yet today."
                    : "No focus sessions yet. Start your first timer."}
                </p>
                <Button
                  nativeButton={false}
                  variant="outline"
                  className="min-h-11 rounded-xl px-4"
                  render={<Link href="/planner" />}
                >
                  <span>
                    {hasAnySessions ? "Start a session" : "Start your first timer"}
                  </span>
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                {remaining === 0
                  ? "Daily focus goal reached—great consistency!"
                  : `${remaining} min left to hit today's target.`}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
