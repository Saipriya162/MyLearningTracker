import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getProfilePageStats } from "@/lib/data/profile"
import ProfileLoading from "@/app/profile/loading"
import { AvatarCreator } from "@/components/profile/avatar-creator"
import { ProfileStats } from "@/components/profile/profile-stats"
import { DataErrorCard } from "@/components/shared/data-error-card"

async function ProfileDataLoader() {
  const statsResult = await getProfilePageStats()

  if (statsResult.code === "unauthenticated") {
    redirect("/login?next=/profile")
  }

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

      {statsResult.error !== null ? (
        <DataErrorCard
          title="Could not load your learning stats"
          description={statsResult.error}
        />
      ) : (
        <ProfileStats
          totalFocusHours={statsResult.data.totalFocusHours}
          currentStreak={statsResult.data.currentStreak}
          completedTopics={statsResult.data.completedTopics}
          unlockedAchievements={statsResult.data.unlockedAchievements}
          totalAchievements={statsResult.data.totalAchievements}
        />
      )}
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileDataLoader />
    </Suspense>
  )
}
