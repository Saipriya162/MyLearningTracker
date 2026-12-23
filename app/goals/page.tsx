import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getFocusSessions } from "@/lib/data/focus-sessions"
import { getGoalsAndMilestones } from "@/lib/data/goals"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"
import GoalsLoading from "@/app/goals/loading"
import { GoalsPageTabs } from "@/components/goals/goals-page-tabs"

async function GoalsDataLoader() {
  const [goalsResult, sessionsResult] = await Promise.all([
    getGoalsAndMilestones(),
    getFocusSessions(),
  ])

  if (
    goalsResult.code === "unauthenticated" ||
    sessionsResult.code === "unauthenticated"
  ) {
    redirect("/login?next=/goals")
  }

  const streakSummary = getStreakSummary(
    sessionsResult.data ?? [],
    OVERVIEW_TODAY_DATE
  )

  return (
    <GoalsPageTabs
      initialGoals={goalsResult.data?.goals ?? []}
      initialMilestones={goalsResult.data?.milestones ?? []}
      currentStreakDays={streakSummary.currentStreak}
      initialError={goalsResult.error}
    />
  )
}

export default function GoalsPage() {
  return (
    <Suspense fallback={<GoalsLoading />}>
      <GoalsDataLoader />
    </Suspense>
  )
}
