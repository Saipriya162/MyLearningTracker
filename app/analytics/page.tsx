import { Clock, Layers, Timer } from "lucide-react"
import { MOCK_FOCUS_SESSIONS, MOCK_TOPICS } from "@/lib/mock-data"
import {
  getAnalyticsSummary,
  getHoursPerTopicSeries,
  getMonthlyFocusSeries,
} from "@/lib/analytics"
import { OVERVIEW_TODAY_DATE, getWeeklyFocusSeries } from "@/lib/overview"
import { StudyTrendsChart } from "@/components/analytics/study-trends-chart"
import { TopicHoursChart } from "@/components/analytics/topic-hours-chart"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function AnalyticsPage() {
  const summary = getAnalyticsSummary(MOCK_FOCUS_SESSIONS)
  const weeklyData = getWeeklyFocusSeries(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE,
    7
  )
  const monthlyData = getMonthlyFocusSeries(
    MOCK_FOCUS_SESSIONS,
    OVERVIEW_TODAY_DATE,
    30
  )
  const topicHours = getHoursPerTopicSeries(MOCK_FOCUS_SESSIONS, MOCK_TOPICS)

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
            <CardDescription>{summary.totalMinutes} minutes total</CardDescription>
          </CardHeader>
          <CardContent className="pt-1">
            <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
              {summary.totalHours}{" "}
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
              Across {summary.activeDays} active study days
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-1">
            <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
              {summary.totalSessions}{" "}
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
              {summary.averageSessionMinutes}{" "}
              <span className="text-base font-medium text-muted-foreground">
                min
              </span>
            </p>
          </CardContent>
        </Card>
      </section>

      <StudyTrendsChart weeklyData={weeklyData} monthlyData={monthlyData} />

      <TopicHoursChart data={topicHours} />
    </div>
  )
}
