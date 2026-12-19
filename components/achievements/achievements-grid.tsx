"use client"

import { useState } from "react"
import { Award, Trophy } from "lucide-react"
import { cn } from "cn"
import type { Achievement } from "@/lib/types"
import { formatTargetDate } from "@/lib/goals"
import { AchievementMedal } from "@/components/achievements/achievement-medal"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AchievementsGridProps {
  achievements: Achievement[]
}

type AchievementFilter = "all" | "unlocked" | "locked"

/**
 * LeetCode-inspired achievement medal grid with progress bars toward locked milestones.
 */
export function AchievementsGrid({ achievements }: AchievementsGridProps) {
  const [filter, setFilter] = useState<AchievementFilter>("all")

  const unlockedCount = achievements.filter((a) => a.unlockedAt !== null).length
  const lockedCount = achievements.length - unlockedCount
  const totalPercent =
    achievements.length > 0
      ? Math.round((unlockedCount / achievements.length) * 100)
      : 0

  const filtered = achievements.filter((item) => {
    if (filter === "unlocked") return item.unlockedAt !== null
    if (filter === "locked") return item.unlockedAt === null
    return true
  })

  return (
    <div className="space-y-8">
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-streak/15 text-streak">
                <Trophy className="size-5" />
              </span>
              <div>
                <p className="font-heading text-base font-semibold text-foreground">
                  {unlockedCount} of {achievements.length} Medals Earned
                </p>
                <p className="text-xs text-muted-foreground">
                  Unlock streak milestones from First Spark to the 365-Day Year
                  Legend
                </p>
              </div>
            </div>

            <Badge variant="secondary" className="tabular-nums">
              {totalPercent}% complete
            </Badge>
          </div>

          <Progress value={totalPercent} className="gap-0" />
        </CardContent>
      </Card>

      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (value === "all" || value === "unlocked" || value === "locked") {
            setFilter(value)
          }
        }}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1 sm:w-fit">
          <TabsTrigger value="all" className="min-h-11 rounded-lg px-3.5">
            All ({achievements.length})
          </TabsTrigger>
          <TabsTrigger value="unlocked" className="min-h-11 rounded-lg px-3.5">
            Unlocked ({unlockedCount})
          </TabsTrigger>
          <TabsTrigger value="locked" className="min-h-11 rounded-lg px-3.5">
            Locked ({lockedCount})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <Award className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No badges match this filter yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((achievement) => {
            const isUnlocked = achievement.unlockedAt !== null
            const hasProgress =
              achievement.progress !== undefined &&
              achievement.target !== undefined &&
              achievement.target > 0
            const progressPercent = hasProgress
              ? Math.min(
                  100,
                  Math.round(
                    ((achievement.progress ?? 0) / (achievement.target ?? 1)) *
                      100
                  )
                )
              : isUnlocked
                ? 100
                : 0

            return (
              <Card
                key={achievement.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl p-6 shadow-sm transition-shadow duration-150 hover:shadow-md [--card-spacing:0px]",
                  !isUnlocked && "bg-muted/30"
                )}
              >
                <CardHeader className="items-center pb-4 text-center">
                  <div className="flex w-full justify-end">
                    <Badge
                      variant={isUnlocked ? "secondary" : "outline"}
                      className={cn(
                        isUnlocked
                          ? "bg-success/15 text-success"
                          : "text-muted-foreground"
                      )}
                    >
                      {isUnlocked ? "Earned" : "In Progress"}
                    </Badge>
                  </div>

                  <div className="py-2">
                    <AchievementMedal
                      iconName={achievement.icon}
                      category={achievement.category}
                      tier={achievement.tier}
                      unlocked={isUnlocked}
                      size={96}
                    />
                  </div>

                  <CardTitle className="text-base font-semibold">
                    {achievement.title}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {achievement.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 border-t border-border/60 pt-4">
                  {hasProgress && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium text-foreground tabular-nums">
                          {achievement.progress} / {achievement.target}{" "}
                          {achievement.unit ?? ""}
                        </span>
                      </div>
                      <Progress value={progressPercent} className="gap-0" />
                    </div>
                  )}

                  <p className="text-center text-xs text-muted-foreground">
                    {achievement.unlockedAt
                      ? `Unlocked on ${formatTargetDate(achievement.unlockedAt.slice(0, 10))}`
                      : `${progressPercent}% toward unlock`}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
