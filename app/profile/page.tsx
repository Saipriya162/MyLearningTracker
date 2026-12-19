import {
  MOCK_ACHIEVEMENTS,
  MOCK_FOCUS_SESSIONS,
  MOCK_TOPICS,
} from "@/lib/mock-data"
import { getAnalyticsSummary } from "@/lib/analytics"
import { OVERVIEW_TODAY_DATE, getStreakSummary } from "@/lib/overview"
import { AvatarCreator } from "@/components/profile/avatar-creator"
import { ProfileStats } from "@/components/profile/profile-stats"

export default function ProfilePage() {
  const analyticsSummary = getAnalyticsSummary(MOCK_FOCUS_SESSIONS)
  const streakSummary = getStreakSummary(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE
  )
  const completedTopics = MOCK_TOPICS.filter(
    (topic) => topic.status === "completed"
  ).length
  const unlockedAchievements = MOCK_ACHIEVEMENTS.filter(
    (ach) => ach.unlockedAt !== null
  ).length

  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Profile
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Create your personal avatar once to represent you across My Learning
          Tracker.
        </p>
      </section>

      <AvatarCreator />

      <ProfileStats
        totalFocusHours={analyticsSummary.totalHours}
        currentStreak={streakSummary.currentStreak}
        completedTopics={completedTopics}
        unlockedAchievements={unlockedAchievements}
        totalAchievements={MOCK_ACHIEVEMENTS.length}
      />
    </div>
  )
}
