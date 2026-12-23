import { Suspense } from "react"
import { redirect } from "next/navigation"
import { AlertCircle, Award } from "lucide-react"
import { getAchievementsPageData } from "@/lib/data/achievements"
import AchievementsLoading from "@/app/achievements/loading"
import { AchievementsGrid } from "@/components/achievements/achievements-grid"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Card, CardContent } from "@/components/ui/card"

async function AchievementsDataLoader() {
  const result = await getAchievementsPageData()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/achievements")
  }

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

      {result.error !== null ? (
        <DataErrorCard
          title="Could not load your achievements"
          description={result.error}
        />
      ) : result.data.achievements.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Award className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                No achievements configured yet
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Run the achievement seed SQL migration in your Supabase SQL
                Editor to add the badge catalog.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {result.data.syncWarning !== null && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p>{result.data.syncWarning}</p>
            </div>
          )}

          <AchievementsGrid achievements={result.data.achievements} />
        </div>
      )}
    </div>
  )
}

export default function AchievementsPage() {
  return (
    <Suspense fallback={<AchievementsLoading />}>
      <AchievementsDataLoader />
    </Suspense>
  )
}
