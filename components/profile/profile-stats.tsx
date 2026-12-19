"use client"

import Link from "next/link"
import { Award, BookCheck, Clock, Coins, Flame, Sparkles } from "lucide-react"
import { useEconomy } from "@/components/companion/economy-provider"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface ProfileStatsProps {
  totalFocusHours: number
  currentStreak: number
  completedTopics: number
  unlockedAchievements: number
  totalAchievements: number
}

/**
 * Displays live learner economy stats and activity highlights below the profile avatar card.
 */
export function ProfileStats({
  totalFocusHours,
  currentStreak,
  completedTopics,
  unlockedAchievements,
  totalAchievements,
}: ProfileStatsProps) {
  const { companion, levelProgress } = useEconomy()

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Sparkles className="size-4" />
          </span>
          <span>Learning Stats</span>
        </CardTitle>
        <CardDescription>
          Level {levelProgress.level} · {levelProgress.title}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              {levelProgress.totalXp.toLocaleString()} XP
            </span>
            <span className="text-muted-foreground tabular-nums">
              {levelProgress.xpIntoLevel} / {levelProgress.xpRequired} XP to Lv.{" "}
              {levelProgress.level + 1}
            </span>
          </div>
          <Progress value={levelProgress.percent} className="gap-0" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-muted/50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Coins className="size-3.5 text-streak" />
              <span>Coins</span>
            </div>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground tabular-nums">
              {companion.coins}
            </p>
          </div>

          <div className="rounded-xl bg-muted/50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              <span>Focus time</span>
            </div>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground tabular-nums">
              {totalFocusHours}h
            </p>
          </div>

          <div className="rounded-xl bg-muted/50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flame className="size-3.5 text-streak" />
              <span>Streak</span>
            </div>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground tabular-nums">
              {currentStreak}d
            </p>
          </div>

          <div className="rounded-xl bg-muted/50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Award className="size-3.5 text-accent" />
              <span>Badges</span>
            </div>
            <p className="mt-1 font-heading text-xl font-semibold text-foreground tabular-nums">
              {unlockedAchievements}/{totalAchievements}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookCheck className="size-4 text-accent" />
            {completedTopics} completed{" "}
            {completedTopics === 1 ? "topic" : "topics"}
          </span>

          <div className="flex items-center gap-2">
            <Button
              nativeButton={false}
              variant="outline"
              className="min-h-11 rounded-xl px-3.5 text-xs"
              render={<Link href="/achievements" />}
            >
              View badges
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              className="min-h-11 rounded-xl px-3.5 text-xs"
              render={<Link href="/settings" />}
            >
              Preferences
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
