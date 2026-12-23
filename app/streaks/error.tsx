"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface StreaksErrorProps {
  reset: () => void
}

export default function StreaksError({ reset }: StreaksErrorProps) {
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

      <DataErrorCard
        title="Something went wrong loading your streaks"
        description="We hit an unexpected problem calculating your streak history. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
