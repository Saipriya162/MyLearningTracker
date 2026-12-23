"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface ProfileErrorProps {
  reset: () => void
}

export default function ProfileError({ reset }: ProfileErrorProps) {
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

      <DataErrorCard
        title="Something went wrong loading your profile"
        description="We hit an unexpected problem connecting to your profile. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
