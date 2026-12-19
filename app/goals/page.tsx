import {
  MOCK_FOCUS_SESSIONS,
  MOCK_GOALS,
  MOCK_MILESTONES,
} from "@/lib/mock-data"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"
import { GoalsPageTabs } from "@/components/goals/goals-page-tabs"

export default function GoalsPage() {
  const streakSummary = getStreakSummary(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE
  )

  return (
    <GoalsPageTabs
      initialGoals={MOCK_GOALS}
      initialMilestones={MOCK_MILESTONES}
      currentStreakDays={streakSummary.currentStreak}
    />
  )
}
