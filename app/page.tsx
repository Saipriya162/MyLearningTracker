import { Suspense } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { CalendarPlus } from "lucide-react"
import { getOverviewPageData } from "@/lib/data/overview"
import OverviewLoading from "@/app/loading"
import { CompanionCard } from "@/components/overview/companion-card"
import { FocusProgressCard } from "@/components/overview/focus-progress-card"
import { StreakCard } from "@/components/overview/streak-card"
import { TodayTasksCard } from "@/components/overview/today-tasks-card"
import { WeeklyActivityChart } from "@/components/overview/weekly-activity-chart"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Button } from "@/components/ui/button"

async function OverviewDataLoader() {
  const result = await getOverviewPageData()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/")
  }

  if (result.error !== null) {
    return (
      <div className="space-y-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">
              Keep your study momentum going today.
            </p>
          </div>

          <Button
            nativeButton={false}
            className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
            render={<Link href="/planner" />}
          >
            <CalendarPlus className="size-4" />
            <span>Plan today</span>
          </Button>
        </section>

        <DataErrorCard
          title="Could not load your overview"
          description={result.error}
        />
      </div>
    )
  }

  const data = result.data
  const greeting = data.displayName
    ? `Welcome back, ${data.displayName}`
    : "Welcome back"
  const tasksKey = `${data.todayDate}:${data.todayTasks
    .map((task) => `${task.id}:${task.done ? 1 : 0}`)
    .join(",")}`

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            {greeting}
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            {data.formattedDate} · Keep your study momentum going today.
          </p>
        </div>

        <Button
          nativeButton={false}
          className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
          render={<Link href="/planner" />}
        >
          <CalendarPlus className="size-4" />
          <span>Plan today</span>
        </Button>
      </section>

      <section
        aria-label="Daily progress summary"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <FocusProgressCard
          minutesToday={data.todayMinutes}
          dailyTargetMinutes={data.dailyTargetMinutes}
          hasAnySessions={data.hasAnyFocusSessions}
          error={data.focusError}
        />
        <StreakCard summary={data.streakSummary} error={data.focusError} />
        <div className="md:col-span-2 lg:col-span-1">
          <CompanionCard
            companion={data.companion}
            mood={data.companionMood}
            futureGoal={data.primaryFutureGoal}
            error={data.companionError}
            futureGoalsError={data.futureGoalsError}
          />
        </div>
      </section>

      <section
        aria-label="Weekly focus and daily plan"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <WeeklyActivityChart data={data.weeklySeries} error={data.focusError} />
        </div>
        <div className="lg:col-span-5">
          <TodayTasksCard
            key={tasksKey}
            initialTasks={data.todayTasks}
            error={data.tasksError}
          />
        </div>
      </section>
    </div>
  )
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<OverviewLoading />}>
      <OverviewDataLoader />
    </Suspense>
  )
}
