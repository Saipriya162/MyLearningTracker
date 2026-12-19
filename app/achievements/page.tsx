import { MOCK_ACHIEVEMENTS } from "@/lib/mock-data"
import { AchievementsGrid } from "@/components/achievements/achievements-grid"

export default function AchievementsPage() {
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

      <AchievementsGrid achievements={MOCK_ACHIEVEMENTS} />
    </div>
  )
}
