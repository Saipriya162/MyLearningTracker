import Link from "next/link"
import { CalendarPlus } from "lucide-react"
import {
  MOCK_COMPANION,
  MOCK_FOCUS_SESSIONS,
  MOCK_FUTURE_GOALS,
  MOCK_PLANNER_TASKS,
  MOCK_TOPICS,
} from "@/lib/mock-data"
import {
  getCompanionMood,
  getCompanionMoodInputFromData,
} from "@/lib/companion"
import {
  DAILY_FOCUS_TARGET_MINUTES,
  OVERVIEW_TODAY_DATE,
  getPrimaryFutureGoal,
  getStreakSummary,
  getTodayFocusMinutes,
  getTodayTasksPreview,
  getWeeklyFocusSeries,
} from "@/lib/overview"
import { CompanionCard } from "@/components/overview/companion-card"
import { FocusProgressCard } from "@/components/overview/focus-progress-card"
import { StreakCard } from "@/components/overview/streak-card"
import { TodayTasksCard } from "@/components/overview/today-tasks-card"
import { WeeklyActivityChart } from "@/components/overview/weekly-activity-chart"
import { Button } from "@/components/ui/button"

export default function OverviewPage() {
  const todayMinutes = getTodayFocusMinutes(MOCK_FOCUS_SESSIONS)
  const streakSummary = getStreakSummary(MOCK_FOCUS_SESSIONS)
  const weeklySeries = getWeeklyFocusSeries(MOCK_FOCUS_SESSIONS)
  const todayTasks = getTodayTasksPreview(MOCK_PLANNER_TASKS, MOCK_TOPICS)
  const primaryFutureGoal = getPrimaryFutureGoal(MOCK_FUTURE_GOALS)
  const companionMood = getCompanionMood(
    getCompanionMoodInputFromData(MOCK_FOCUS_SESSIONS, OVERVIEW_TODAY_DATE)
  )

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Welcome back, Alex
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Friday, Dec 18 · Keep your study momentum going today.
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
          minutesToday={todayMinutes}
          dailyTargetMinutes={DAILY_FOCUS_TARGET_MINUTES}
        />
        <StreakCard summary={streakSummary} />
        <div className="md:col-span-2 lg:col-span-1">
          <CompanionCard
            companion={MOCK_COMPANION}
            mood={companionMood}
            futureGoal={primaryFutureGoal}
          />
        </div>
      </section>

      <section
        aria-label="Weekly focus and daily plan"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <WeeklyActivityChart data={weeklySeries} />
        </div>
        <div className="lg:col-span-5">
          <TodayTasksCard initialTasks={todayTasks} />
        </div>
      </section>
    </div>
  )
}
