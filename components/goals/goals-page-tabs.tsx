"use client"

import { Sparkles, Target } from "lucide-react"
import type { Goal, Milestone } from "@/lib/types"
import { FutureGoalsWorkspace } from "@/components/goals/future-goals-workspace"
import { LearningGoalsSection } from "@/components/goals/learning-goals-section"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface GoalsPageTabsProps {
  initialGoals: Goal[]
  initialMilestones: Milestone[]
  currentStreakDays: number
  initialError?: string | null
}

/**
 * Organizes /goals into two uncluttered tabs: Learning Goals (with milestones) and Future Goals & Economy.
 */
export function GoalsPageTabs({
  initialGoals,
  initialMilestones,
  currentStreakDays,
  initialError = null,
}: GoalsPageTabsProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Goals &amp; Milestones
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Set learning goals with target dates and milestones, or fund future
          rewards with your companion coins.
        </p>
      </section>

      <Tabs defaultValue="learning" className="space-y-6">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1 sm:w-fit">
          <TabsTrigger value="learning" className="min-h-11 gap-2 rounded-lg px-4">
            <Target className="size-4" />
            <span>Learning Goals</span>
          </TabsTrigger>
          <TabsTrigger value="future" className="min-h-11 gap-2 rounded-lg px-4">
            <Sparkles className="size-4" />
            <span>Future Goals &amp; Economy</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="learning">
          <LearningGoalsSection
            initialGoals={initialGoals}
            initialMilestones={initialMilestones}
            initialError={initialError}
          />
        </TabsContent>

        <TabsContent value="future">
          <FutureGoalsWorkspace
            currentStreakDays={currentStreakDays}
            hidePageHeading
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
