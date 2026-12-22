"use client"

import { useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Flame,
  ListChecks,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Timer,
  Trash2,
  X,
} from "lucide-react"
import { cn } from "cn"
import type { FutureGoal } from "@/lib/types"
import { ECONOMY_RULES } from "@/lib/companion"
import { useEconomy } from "@/components/companion/economy-provider"
import { PersonalAvatar } from "@/components/companion/personal-avatar"
import { FutureGoalDialog } from "@/components/goals/future-goal-dialog"
import { FutureGoalScene } from "@/components/goals/future-goal-scene"
import { useProfile } from "@/components/profile/profile-provider"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

interface FutureGoalsWorkspaceProps {
  currentStreakDays: number
  hidePageHeading?: boolean
}

const SAVE_INCREMENTS = [25, 50, 100]

/**
 * Goals & Companion Economy workspace featuring Level/XP bar, coin rules, and Future Goals scenes.
 */
export function FutureGoalsWorkspace({
  currentStreakDays,
  hidePageHeading = false,
}: FutureGoalsWorkspaceProps) {
  const {
    companion,
    levelProgress,
    futureGoals,
    transactions,
    streakClaimed,
    isLoading,
    loadError,
    actionError,
    retryLoad,
    dismissActionError,
    claimStreakBonus,
    addFutureGoal,
    contributeCoinsToGoal,
    deleteFutureGoal,
  } = useEconomy()
  const { profile, isAvatarFinalized } = useProfile()

  const [createOpen, setCreateOpen] = useState(false)
  const [createSessionKey, setCreateSessionKey] = useState(0)
  const [deletingGoal, setDeletingGoal] = useState<FutureGoal | null>(null)
  const [isDeletingGoal, setIsDeletingGoal] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isClaimingStreak, setIsClaimingStreak] = useState(false)
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(
    null
  )
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  async function handleClaimStreak() {
    if (isClaimingStreak) return
    setFeedbackMessage(null)
    setIsClaimingStreak(true)
    try {
      const { reward } = await claimStreakBonus(currentStreakDays)
      if (reward) {
        setFeedbackMessage(
          `Claimed +${reward.coins} coins and +${reward.xp} XP for your ${currentStreakDays}-day streak!`
        )
      }
    } finally {
      setIsClaimingStreak(false)
    }
  }

  async function handleContribute(goal: FutureGoal, amount: number) {
    if (contributingGoalId) return
    setFeedbackMessage(null)
    setContributingGoalId(goal.id)
    try {
      const { transferred } = await contributeCoinsToGoal(goal.id, amount)
      if (transferred > 0) {
        setFeedbackMessage(`Saved ${transferred} coins toward ${goal.title}.`)
      }
    } finally {
      setContributingGoalId(null)
    }
  }

  async function handleConfirmDeleteGoal() {
    if (!deletingGoal || isDeletingGoal) return
    setDeleteError(null)
    setIsDeletingGoal(true)
    try {
      const error = await deleteFutureGoal(deletingGoal.id)
      if (error) {
        setDeleteError(error)
        return
      }
      setDeleteError(null)
      setDeletingGoal(null)
    } finally {
      setIsDeletingGoal(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-8" aria-busy="true" aria-label="Loading companion and goals">
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="space-y-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <Skeleton className="size-18 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-36 rounded-md" />
                  <Skeleton className="h-4 w-48 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-14 w-36 rounded-xl" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>

        <Skeleton className="h-48 rounded-2xl" />
      </div>
    )
  }

  if (loadError) {
    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </span>
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Could not load companion &amp; coin data
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
          </div>
          <Button
            type="button"
            onClick={retryLoad}
            className="min-h-11 gap-2 rounded-xl px-4"
          >
            <RefreshCw className="size-4" />
            <span>Try again</span>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      {!hidePageHeading && (
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Goals &amp; Companion Economy
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">
              Earn coins and XP from focus sessions, completed tasks, and
              streaks to build your future goals.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => {
              setCreateSessionKey((prev) => prev + 1)
              setCreateOpen(true)
            }}
            className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
          >
            <Plus className="size-4" />
            <span>Add future goal</span>
          </Button>
        </section>
      )}

      {/* Companion Level, XP Bar & Economy Rules */}
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="space-y-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              {isAvatarFinalized && profile.avatarConfig ? (
                <PersonalAvatar
                  presetId={profile.avatarConfig.presetId}
                  mood="focused"
                  name={profile.avatarConfig.avatarName || profile.displayName}
                  size={72}
                />
              ) : (
                <div className="flex size-18 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="size-7" />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-primary text-primary-foreground">
                    Level {levelProgress.level}
                  </Badge>
                  <span className="font-heading text-base font-semibold text-foreground">
                    {levelProgress.title}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {levelProgress.totalXp.toLocaleString()} total XP ·{" "}
                  {levelProgress.xpToNextLevel} XP to Level{" "}
                  {levelProgress.level + 1}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2.5">
                <Coins className="size-5 text-streak" />
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Coin wallet
                  </p>
                  <p className="font-heading text-lg font-semibold text-foreground tabular-nums">
                    {companion.coins.toLocaleString()}
                  </p>
                </div>
              </div>

              {currentStreakDays > 0 && (
                <Button
                  type="button"
                  variant={streakClaimed ? "outline" : "secondary"}
                  disabled={streakClaimed || isClaimingStreak}
                  onClick={handleClaimStreak}
                  className="min-h-11 gap-2 rounded-xl px-4"
                >
                  {isClaimingStreak ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Flame className="size-4 text-streak" />
                  )}
                  <span>
                    {isClaimingStreak
                      ? "Claiming..."
                      : streakClaimed
                        ? "Streak bonus claimed"
                        : `Claim ${currentStreakDays}d streak`}
                  </span>
                </Button>
              )}
            </div>
          </div>

          {/* XP Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Level {levelProgress.level} XP Progress
              </span>
              <span className="text-muted-foreground tabular-nums">
                {levelProgress.xpIntoLevel} / {levelProgress.xpRequired} XP (
                {levelProgress.percent}%)
              </span>
            </div>
            <Progress value={levelProgress.percent} className="gap-0" />
          </div>

          {/* Economy Rules Breakdown */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Timer className="size-4" />
              </span>
              <div className="text-xs">
                <p className="font-medium text-foreground">Focus minutes</p>
                <p className="text-muted-foreground">
                  +{ECONOMY_RULES.coinsPerFocusMinute} coin · +
                  {ECONOMY_RULES.xpPerFocusMinute} XP / min
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <ListChecks className="size-4" />
              </span>
              <div className="text-xs">
                <p className="font-medium text-foreground">Completed tasks</p>
                <p className="text-muted-foreground">
                  +{ECONOMY_RULES.coinsPerCompletedTask} coins · +
                  {ECONOMY_RULES.xpPerCompletedTask} XP / task
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-streak/15 text-streak">
                <Flame className="size-4" />
              </span>
              <div className="text-xs">
                <p className="font-medium text-foreground">Daily streaks</p>
                <p className="text-muted-foreground">
                  +{ECONOMY_RULES.coinsPerStreakDay} coins · +
                  {ECONOMY_RULES.xpPerStreakDay} XP / day
                </p>
              </div>
            </div>
          </div>

          {actionError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{actionError}</span>
              </div>
              <button
                type="button"
                onClick={dismissActionError}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                aria-label="Dismiss error"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          {feedbackMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs text-foreground"
            >
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              <span>{feedbackMessage}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Future Goals Section */}
      <section aria-label="Future goals" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Future Goals
          </h2>
          <div className="flex items-center gap-2">
            <Button
              nativeButton={false}
              variant="ghost"
              className="min-h-11 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground"
              render={<Link href="/planner" />}
            >
              Earn more in Planner
            </Button>
            {hidePageHeading && (
              <Button
                type="button"
                onClick={() => {
                  setCreateSessionKey((prev) => prev + 1)
                  setCreateOpen(true)
                }}
                className="min-h-11 rounded-xl px-4"
              >
                <Plus className="size-4" />
                <span>Add future goal</span>
              </Button>
            )}
          </div>
        </div>

        {futureGoals.length === 0 ? (
          <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
            <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Target className="size-6" />
              </span>
              <div className="space-y-1">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  No future goals yet
                </h3>
                <p className="max-w-md text-sm text-muted-foreground">
                  Add a personal goal with a coin target and watch the progress
                  scene fill up as you save coins.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  setCreateSessionKey((prev) => prev + 1)
                  setCreateOpen(true)
                }}
                className="min-h-11 rounded-xl px-4"
              >
                <Plus className="size-4" />
                <span>Add your first goal</span>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {futureGoals.map((goal) => {
              const safeTarget = goal.coinTarget > 0 ? goal.coinTarget : 1
              const percent = Math.min(
                100,
                Math.round((goal.coinsSaved / safeTarget) * 100)
              )
              const remaining = Math.max(0, goal.coinTarget - goal.coinsSaved)
              const isFunded = remaining === 0

              return (
                <Card
                  key={goal.id}
                  className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
                >
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base font-semibold">
                      {goal.title}
                    </CardTitle>
                    <CardDescription className="tabular-nums">
                      {goal.coinsSaved.toLocaleString()} /{" "}
                      {goal.coinTarget.toLocaleString()} coins saved
                    </CardDescription>
                    <CardAction className="flex items-center gap-1.5">
                      <Badge
                        variant={isFunded ? "default" : "secondary"}
                        className={cn(
                          isFunded && "bg-success text-success-foreground"
                        )}
                      >
                        {isFunded ? "Goal funded!" : `${percent}%`}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingGoal(goal)}
                        className="size-11 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete ${goal.title}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </CardAction>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-1">
                    <FutureGoalScene percent={percent} title={goal.title} />

                    <Progress value={percent} className="gap-0" />

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {SAVE_INCREMENTS.map((amount) => (
                        <Button
                          key={amount}
                          type="button"
                          variant="outline"
                          disabled={
                            isFunded ||
                            companion.coins <= 0 ||
                            contributingGoalId === goal.id
                          }
                          onClick={() => handleContribute(goal, amount)}
                          className="min-h-11 rounded-xl px-3.5 text-xs font-medium"
                        >
                          Save +{amount}
                        </Button>
                      ))}

                      {!isFunded && (
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={
                            companion.coins <= 0 ||
                            contributingGoalId === goal.id
                          }
                          onClick={() => handleContribute(goal, remaining)}
                          className="min-h-11 gap-1.5 rounded-xl px-3.5 text-xs font-medium"
                        >
                          {contributingGoalId === goal.id && (
                            <Loader2 className="size-3.5 animate-spin" />
                          )}
                          <span>
                            {companion.coins >= remaining
                              ? "Complete goal"
                              : "Save all"}
                          </span>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Recent Coin Activity */}
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">
            Recent Coin Activity
          </CardTitle>
          <CardDescription>
            Coins earned from study sessions and saved toward goals
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-1">
          {transactions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No coin transactions yet. Complete a focus block or planner task to
              earn coins!
            </p>
          ) : (
            <ul className="space-y-2">
              {transactions.slice(0, 8).map((tx) => {
                const isPositive = tx.amount >= 0
                return (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-muted/45 px-3.5 py-2.5 text-sm"
                  >
                    <span className="truncate text-foreground">{tx.reason}</span>
                    <span
                      className={cn(
                        "shrink-0 font-medium tabular-nums",
                        isPositive ? "text-success" : "text-muted-foreground"
                      )}
                    >
                      {isPositive ? `+${tx.amount}` : tx.amount} coins
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <FutureGoalDialog
        open={createOpen}
        sessionKey={createSessionKey}
        onOpenChange={setCreateOpen}
        onCreate={addFutureGoal}
      />

      <Dialog
        open={deletingGoal !== null}
        onOpenChange={(open) => {
          if (isDeletingGoal) return
          if (!open) {
            setDeleteError(null)
            setDeletingGoal(null)
          }
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove future goal</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-medium text-foreground">
                {deletingGoal?.title}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isDeletingGoal}
              onClick={() => {
                setDeleteError(null)
                setDeletingGoal(null)
              }}
              className="min-h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeletingGoal}
              onClick={handleConfirmDeleteGoal}
              className="min-h-11 gap-2 rounded-xl px-4"
            >
              {isDeletingGoal && <Loader2 className="size-4 animate-spin" />}
              <span>{isDeletingGoal ? "Removing..." : "Remove"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
