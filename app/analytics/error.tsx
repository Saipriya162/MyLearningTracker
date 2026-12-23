"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface AnalyticsErrorProps {
  reset: () => void
}

export default function AnalyticsError({ reset }: AnalyticsErrorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Explore weekly and monthly study trends alongside hours invested per
          topic.
        </p>
      </section>

      <DataErrorCard
        title="Something went wrong loading your analytics"
        description="We hit an unexpected problem calculating your focus trends. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
