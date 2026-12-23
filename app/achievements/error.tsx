"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface AchievementsErrorProps {
  reset: () => void
}

export default function AchievementsError({ reset }: AchievementsErrorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Achievements
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Celebrate unlocked badges and see what milestones are waiting ahead.
        </p>
      </section>

      <DataErrorCard
        title="Something went wrong loading your achievements"
        description="We hit an unexpected problem checking your badge progress. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
