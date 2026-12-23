import { Suspense } from "react"
import { redirect } from "next/navigation"
import { Clock, Layers, Timer } from "lucide-react"
import { getAnalyticsPageData } from "@/lib/data/analytics"
import AnalyticsLoading from "@/app/analytics/loading"
import { StudyTrendsChart } from "@/components/analytics/study-trends-chart"
import { TopicHoursChart } from "@/components/analytics/topic-hours-chart"
import { DataErrorCard } from "@/components/shared/data-error-card"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

async function AnalyticsDataLoader() {
  const result = await getAnalyticsPageData()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/analytics")
  }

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

      {result.error !== null ? (
        <DataErrorCard
          title="Could not load your analytics"
          description={result.error}
        />
      ) : (
        <>
          <section
            aria-label="Focus summary metrics"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="size-4" />
                  </span>
                  <span>Total Focus Time</span>
                </CardTitle>
                <CardDescription>
                  {result.data.summary.totalMinutes} minutes total
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  {result.data.summary.totalHours}{" "}
                  <span className="text-base font-medium text-muted-foreground">
                    hrs
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <Layers className="size-4" />
                  </span>
                  <span>Focus Sessions</span>
                </CardTitle>
                <CardDescription>
                  Across {result.data.summary.activeDays} active study days
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  {result.data.summary.totalSessions}{" "}
                  <span className="text-base font-medium text-muted-foreground">
                    blocks
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl p-6 shadow-sm sm:col-span-2 lg:col-span-1 [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-streak/15 text-streak">
                    <Timer className="size-4" />
                  </span>
                  <span>Average Session</span>
                </CardTitle>
                <CardDescription>Mean focus block duration</CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  {result.data.summary.averageSessionMinutes}{" "}
                  <span className="text-base font-medium text-muted-foreground">
                    min
                  </span>
                </p>
              </CardContent>
            </Card>
          </section>

          <StudyTrendsChart
            weeklyData={result.data.weeklyData}
            monthlyData={result.data.monthlyData}
          />

          {result.data.topicsError !== null ? (
            <DataErrorCard
              title="Could not load topic breakdown"
              description={result.data.topicsError}
            />
          ) : (
            <TopicHoursChart data={result.data.topicHours} />
          )}
        </>
      )}
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsLoading />}>
      <AnalyticsDataLoader />
    </Suspense>
  )
}
