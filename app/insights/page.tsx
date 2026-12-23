import { Suspense } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Coffee,
  Lightbulb,
  Sparkles,
} from "lucide-react"
import type { InsightCategory } from "@/lib/types"
import { getInsightsPageData } from "@/lib/data/insights"
import InsightsLoading from "@/app/insights/loading"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CATEGORY_META: Record<
  InsightCategory,
  { label: string; badgeClassName: string }
> = {
  schedule: {
    label: "Schedule",
    badgeClassName: "bg-primary/10 text-primary",
  },
  topics: {
    label: "Topics",
    badgeClassName: "bg-streak/15 text-streak",
  },
  habits: {
    label: "Habits",
    badgeClassName: "bg-accent/15 text-accent",
  },
  consistency: {
    label: "Consistency",
    badgeClassName: "bg-primary/10 text-primary",
  },
}

async function InsightsDataLoader() {
  const result = await getInsightsPageData()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/insights")
  }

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

      {result.error !== null ? (
        <DataErrorCard
          title="Could not load your learning insights"
          description={result.error}
        />
      ) : (
        <>
          <section
            aria-label="Insights overview"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="size-4" />
                  </span>
                  <span>Best Study Time</span>
                </CardTitle>
                <CardDescription>Highest focus volume</CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-lg font-semibold text-foreground">
                  {result.data.summary.bestStudyWindow}
                </p>
                <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                  {result.data.summary.bestWindowMinutes} focus minutes in this
                  window
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-streak/15 text-streak">
                    <AlertCircle className="size-4" />
                  </span>
                  <span>Neglected Topics</span>
                </CardTitle>
                <CardDescription>7+ days without focus time</CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-3xl font-semibold text-foreground tabular-nums">
                  {result.data.summary.neglectedTopicsCount}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {result.data.summary.neglectedTopicsCount === 0
                    ? "All active subjects studied recently"
                    : "Topics ready for a quick refresh"}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl p-6 shadow-sm sm:col-span-2 lg:col-span-1 [--card-spacing:0px]">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <Coffee className="size-4" />
                  </span>
                  <span>Breaks Taken</span>
                </CardTitle>
                <CardDescription>Short &amp; sleep breaks logged</CardDescription>
              </CardHeader>
              <CardContent className="pt-1">
                <p className="font-heading text-3xl font-semibold text-foreground tabular-nums">
                  {result.data.summary.breakSessionsCount}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rest blocks supporting focus retention
                </p>
              </CardContent>
            </Card>
          </section>

          <section aria-label="Recommendations" className="space-y-4">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Recommendations
            </h2>

            {result.data.summary.insights.length === 0 ? (
              <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
                <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Lightbulb className="size-6" />
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Log a few focus sessions and topics to unlock personalized
                    study recommendations.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {result.data.summary.insights.map((insight) => {
                  const cat = CATEGORY_META[insight.category]
                  return (
                    <Card
                      key={insight.id}
                      className="flex flex-col justify-between rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
                    >
                      <CardHeader className="pb-4">
                        <div className="space-y-1.5">
                          <Badge
                            variant="secondary"
                            className={cat.badgeClassName}
                          >
                            {cat.label}
                          </Badge>
                          <CardTitle className="text-base font-semibold">
                            {insight.title}
                          </CardTitle>
                        </div>
                        <CardAction>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                            <Sparkles className="size-3.5 text-accent" />
                            {insight.metricLabel}
                          </span>
                        </CardAction>
                      </CardHeader>

                      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {insight.description}
                        </p>

                        <Button
                          nativeButton={false}
                          variant="outline"
                          className="min-h-11 w-fit gap-2 rounded-xl px-4"
                          render={<Link href={insight.actionHref} />}
                        >
                          <span>{insight.actionLabel}</span>
                          <ArrowRight className="size-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default function InsightsPage() {
  return (
    <Suspense fallback={<InsightsLoading />}>
      <InsightsDataLoader />
    </Suspense>
  )
}
