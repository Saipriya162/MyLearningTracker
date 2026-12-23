"use client"

import { DataErrorCard } from "@/components/shared/data-error-card"

interface SettingsErrorProps {
  reset: () => void
}

export default function SettingsError({ reset }: SettingsErrorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Customize your color theme and Focus Timer preferences.
        </p>
      </section>

      <DataErrorCard
        title="Something went wrong loading your settings"
        description="We hit an unexpected problem connecting to your preferences. Please try again."
        onRetry={reset}
      />
    </div>
  )
}
