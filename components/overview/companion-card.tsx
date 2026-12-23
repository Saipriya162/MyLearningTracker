"use client"

import Link from "next/link"
import { ArrowRight, Coins, Play, Sparkles, UserPlus } from "lucide-react"
import type { Companion, CompanionMood, FutureGoal } from "@/lib/types"
import { COMPANION_MOOD_COPY, getLevelProgress } from "@/lib/companion"
import { useEconomy } from "@/components/companion/economy-provider"
import { PersonalAvatar } from "@/components/companion/personal-avatar"
import { useFocusTimer } from "@/components/focus/focus-timer-provider"
import { useProfile } from "@/components/profile/profile-provider"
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
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

interface CompanionCardProps {
  companion: Companion | null
  mood: CompanionMood
  futureGoal: FutureGoal | null
  error?: string | null
  futureGoalsError?: string | null
}

/**
 * Displays the user's finalized personal avatar, live level/XP bar, coins, and primary future goal.
 */
export function CompanionCard({
  companion: initialCompanion,
  mood,
  futureGoal: initialFutureGoal,
  error = null,
  futureGoalsError = null,
}: CompanionCardProps) {
  const { mode: timerMode, status: timerStatus } = useFocusTimer()
  const { profile, isAvatarFinalized, isHydrated } = useProfile()
  const {
    companion: liveCompanion,
    futureGoals,
    isLoading: isEconomyLoading,
    loadError: economyLoadError,
    retryLoad,
  } = useEconomy()

  if (error) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <Sparkles className="size-4" />
            </span>
            <span>Companion</span>
          </CardTitle>
          <CardDescription>Level, mood, and coins</CardDescription>
        </CardHeader>
        <CardContent className="pt-1">
          <DataErrorCard compact description={error} />
        </CardContent>
      </Card>
    )
  }

  if (!isHydrated) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <Skeleton className="h-5 w-36 rounded-md" />
          <Skeleton className="h-4 w-28 rounded-md" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  const hasLiveCompanion = !isEconomyLoading && liveCompanion.id !== ""
  const activeCompanion = hasLiveCompanion ? liveCompanion : initialCompanion

  if (!activeCompanion && economyLoadError) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <Sparkles className="size-4" />
            </span>
            <span>Companion</span>
          </CardTitle>
          <CardDescription>Level, mood, and coins</CardDescription>
        </CardHeader>
        <CardContent className="pt-1">
          <DataErrorCard
            compact
            description={economyLoadError}
            onRetry={retryLoad}
          />
        </CardContent>
      </Card>
    )
  }

  if (!activeCompanion) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <Sparkles className="size-4" />
            </span>
            <span>Companion</span>
          </CardTitle>
          <CardDescription>Not set up yet</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your learning companion isn&apos;t initialized yet. Visit your
              profile to get started.
            </p>
          </div>
          <Button
            nativeButton={false}
            className="min-h-11 w-full gap-2 rounded-xl"
            render={<Link href="/profile" />}
          >
            <Sparkles className="size-4" />
            <span>Open profile</span>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!isAvatarFinalized || !profile.avatarConfig) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserPlus className="size-4" />
            </span>
            <span>Your Study Avatar</span>
          </CardTitle>
          <CardDescription>One-time profile setup</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-4">
            <p className="text-sm leading-relaxed text-foreground">
              Create your personal avatar once. It stays permanent and tracks
              your level, coins, and study moods.
            </p>
          </div>

          <Button
            nativeButton={false}
            className="min-h-11 w-full gap-2 rounded-xl"
            render={<Link href="/profile" />}
          >
            <Sparkles className="size-4" />
            <span>Create your avatar</span>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const effectiveMood: CompanionMood =
    timerStatus === "running" && timerMode === "long_break" ? "sleepy" : mood

  const moodCopy = COMPANION_MOOD_COPY[effectiveMood]
  const levelProgress = getLevelProgress(activeCompanion.xp)
  const primaryGoal =
    hasLiveCompanion && futureGoals.length > 0
      ? futureGoals[0]
      : initialFutureGoal
  const coins = activeCompanion.coins
  const goalPercent =
    primaryGoal && primaryGoal.coinTarget > 0
      ? Math.min(
          100,
          Math.round((primaryGoal.coinsSaved / primaryGoal.coinTarget) * 100)
        )
      : 0
  const avatarTitle = profile.avatarConfig.avatarName || profile.displayName

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Sparkles className="size-4" />
          </span>
          <span>{avatarTitle}</span>
        </CardTitle>
        <CardDescription>
          Level {levelProgress.level} · {levelProgress.title}
        </CardDescription>
        <CardAction>
          <Badge variant="outline" className={moodCopy.badgeClassName}>
            {moodCopy.label}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
        <div className="flex items-center gap-3.5">
          <PersonalAvatar
            presetId={profile.avatarConfig.presetId}
            mood={effectiveMood}
            name={avatarTitle}
            size={84}
          />

          <div className="min-w-0 flex-1 rounded-2xl border border-border/80 bg-muted/60 px-3.5 py-2.5">
            <p className="text-xs leading-relaxed text-foreground sm:text-sm">
              {moodCopy.message}
            </p>
          </div>
        </div>

        {effectiveMood === "uninterested" && moodCopy.comebackTask && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-streak/30 bg-streak/10 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">
                {moodCopy.comebackTask.title}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {moodCopy.comebackTask.minutes} min · gentle restart
              </p>
            </div>
            <Button
              nativeButton={false}
              size="sm"
              className="min-h-11 shrink-0 gap-1.5 rounded-xl px-3"
              render={<Link href="/planner" />}
            >
              <Play className="size-3.5" />
              <span>Start</span>
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5">
          <div className="text-xs">
            <span className="font-medium text-foreground">
              {levelProgress.totalXp.toLocaleString()} XP
            </span>
            <span className="ml-1.5 text-muted-foreground">
              ({levelProgress.xpToNextLevel} to Lv. {levelProgress.level + 1})
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs">
            <Coins className="size-3.5 text-streak" />
            <span className="tabular-nums">{coins}</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                Level {levelProgress.level} XP
              </span>
              <span className="font-medium text-foreground tabular-nums">
                {levelProgress.xpIntoLevel}/{levelProgress.xpRequired}
              </span>
            </div>
            <Progress value={levelProgress.percent} className="gap-0" />
          </div>

          {primaryGoal ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-muted-foreground">
                  Goal: {primaryGoal.title}
                </span>
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {goalPercent}%
                </span>
              </div>
              <Progress value={goalPercent} className="gap-0" />
            </div>
          ) : futureGoalsError ? (
            <p className="text-xs text-destructive" role="alert">
              {futureGoalsError}
            </p>
          ) : null}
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
