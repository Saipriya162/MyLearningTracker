"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface InsightsErrorProps {
  reset: () => void
}

export default function InsightsError({ reset }: InsightsErrorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Learning Insights
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Rule-based recommendations based on your study times, topic coverage,
          and break habits.
        </p>
      </section>

      <DataErrorCard
        title="Something went wrong loading your insights"
        description="We hit an unexpected problem generating your recommendations. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
