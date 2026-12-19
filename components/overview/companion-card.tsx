import Link from "next/link"
import { ArrowRight, Coins, Sparkles } from "lucide-react"
import type { Companion, FutureGoal } from "@/lib/types"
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
import { Progress } from "@/components/ui/progress"

interface CompanionCardProps {
  companion: Companion | null
  futureGoal: FutureGoal | null
}

const MOOD_LABELS: Record<Companion["mood"], string> = {
  happy: "Happy",
  energized: "Energized",
  sleepy: "Sleepy",
  sad: "Needs a visit",
  unwell: "Low energy",
  celebrating: "Celebrating",
}

/**
 * Companion card placeholder showcasing the user's learning companion and future goal savings.
 */
export function CompanionCard({ companion, futureGoal }: CompanionCardProps) {
  if (!companion) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <Sparkles className="size-4" />
            </span>
            <span>Learning Companion</span>
          </CardTitle>
          <CardDescription>Companion setup pending</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Your virtual study companion will appear here once initialized.
          </p>
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11 w-full rounded-xl"
            render={<Link href="/profile" />}
          >
            <span>Set up companion</span>
            <ArrowRight className="size-4" />
          </Button>
        </CardContent>
      </Card>
    )
  }

  const xpIntoLevel = companion.xp % 250
  const xpPercent = Math.min(100, Math.round((xpIntoLevel / 250) * 100))
  const goalPercent =
    futureGoal && futureGoal.coinTarget > 0
      ? Math.min(
          100,
          Math.round((futureGoal.coinsSaved / futureGoal.coinTarget) * 100)
        )
      : 0

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Sparkles className="size-4" />
          </span>
          <span>{companion.name}</span>
        </CardTitle>
        <CardDescription className="capitalize">
          Level {companion.level} {companion.species} · Companion preview
        </CardDescription>
        <CardAction>
          <Badge variant="outline" className="border-accent/40 text-accent">
            {MOOD_LABELS[companion.mood]}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-1">
        <div className="flex items-center justify-between rounded-xl bg-muted/60 p-3.5">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-heading text-lg font-semibold text-primary"
            >
              {companion.name.slice(0, 1)}
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                {companion.xp.toLocaleString()} XP
              </p>
              <p className="text-xs text-muted-foreground">
                {250 - xpIntoLevel} XP to Lv. {companion.level + 1}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1.5 text-sm font-medium text-foreground shadow-xs">
            <Coins className="size-4 text-streak" />
            <span className="tabular-nums">{companion.coins}</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Level progress</span>
              <span className="font-medium text-foreground tabular-nums">
                {xpPercent}%
              </span>
            </div>
            <Progress value={xpPercent} className="gap-0" />
          </div>

          {futureGoal && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-muted-foreground">
                  Goal: {futureGoal.title}
                </span>
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {goalPercent}%
                </span>
              </div>
              <Progress value={goalPercent} className="gap-0" />
            </div>
          )}
        </div>

        <Button
          nativeButton={false}
          variant="ghost"
          className="min-h-11 w-full justify-between rounded-xl px-3 text-sm text-muted-foreground hover:text-foreground"
          render={<Link href="/goals" />}
        >
          <span>Explore future goals</span>
          <ArrowRight className="size-4" />
        </Button>
      </CardContent>
    </Card>
  )
}
