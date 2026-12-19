"use client"

import * as React from "react"
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react"
import type {
  CoinTransaction,
  Companion,
  EconomyReward,
  FutureGoal,
  LevelProgress,
} from "@/lib/types"
import { MOCK_USER_ID } from "@/lib/mock-data"
import {
  calculateFocusReward,
  calculateStreakReward,
  calculateTaskCompletionReward,
  getLevelProgress,
} from "@/lib/companion"

interface EconomyContextValue {
  companion: Companion
  levelProgress: LevelProgress
  futureGoals: FutureGoal[]
  transactions: CoinTransaction[]
  streakClaimed: boolean
  awardFocusSession: (minutes: number) => EconomyReward
  awardTaskCompletion: (taskId: string, taskTitle: string) => EconomyReward | null
  claimStreakBonus: (streakDays: number) => EconomyReward | null
  addFutureGoal: (title: string, coinTarget: number) => void
  contributeCoinsToGoal: (goalId: string, amount: number) => number
  deleteFutureGoal: (goalId: string) => void
}

const EconomyContext = createContext<EconomyContextValue | null>(null)

interface EconomyProviderProps {
  initialCompanion: Companion
  initialFutureGoals: FutureGoal[]
  initialTransactions: CoinTransaction[]
  children: React.ReactNode
}

/**
 * Shared local state for companion coins, XP/levels, coin transactions, and future goals.
 */
export function EconomyProvider({
  initialCompanion,
  initialFutureGoals,
  initialTransactions,
  children,
}: EconomyProviderProps) {
  const [companion, setCompanion] = useState<Companion>(initialCompanion)
  const [futureGoals, setFutureGoals] =
    useState<FutureGoal[]>(initialFutureGoals)
  const [transactions, setTransactions] =
    useState<CoinTransaction[]>(initialTransactions)
  const [streakClaimed, setStreakClaimed] = useState(false)

  const awardedTaskIdsRef = useRef<Set<string>>(new Set())
  const companionRef = useRef(companion)
  const futureGoalsRef = useRef(futureGoals)

  React.useEffect(() => {
    companionRef.current = companion
  }, [companion])

  React.useEffect(() => {
    futureGoalsRef.current = futureGoals
  }, [futureGoals])

  const applyReward = useCallback((reward: EconomyReward, reason: string) => {
    if (reward.coins <= 0 && reward.xp <= 0) return

    const nowIso = new Date().toISOString()

    setCompanion((prev) => {
      const nextXp = prev.xp + reward.xp
      const nextLevel = getLevelProgress(nextXp).level
      return {
        ...prev,
        coins: prev.coins + reward.coins,
        xp: nextXp,
        level: nextLevel,
        lastActive: nowIso,
      }
    })

    if (reward.coins !== 0) {
      const tx: CoinTransaction = {
        id: `tx-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: MOCK_USER_ID,
        amount: reward.coins,
        reason,
        createdAt: nowIso,
      }
      setTransactions((prev) => [tx, ...prev])
    }
  }, [])

  const awardFocusSession = useCallback(
    (minutes: number): EconomyReward => {
      const reward = calculateFocusReward(minutes)
      applyReward(reward, `Completed ${minutes}m focus session`)
      return reward
    },
    [applyReward]
  )

  const awardTaskCompletion = useCallback(
    (taskId: string, taskTitle: string): EconomyReward | null => {
      if (awardedTaskIdsRef.current.has(taskId)) {
        return null
      }
      awardedTaskIdsRef.current.add(taskId)
      const reward = calculateTaskCompletionReward()
      applyReward(reward, `Completed task: ${taskTitle}`)
      return reward
    },
    [applyReward]
  )

  const claimStreakBonus = useCallback(
    (streakDays: number): EconomyReward | null => {
      if (streakClaimed || streakDays <= 0) {
        return null
      }
      setStreakClaimed(true)
      const reward = calculateStreakReward(streakDays)
      applyReward(reward, `Claimed ${streakDays}-day streak bonus`)
      return reward
    },
    [streakClaimed, applyReward]
  )

  const addFutureGoal = useCallback((title: string, coinTarget: number) => {
    const newGoal: FutureGoal = {
      id: `future-${Date.now()}`,
      userId: MOCK_USER_ID,
      title,
      coinTarget,
      coinsSaved: 0,
    }
    setFutureGoals((prev) => [newGoal, ...prev])
  }, [])

  const contributeCoinsToGoal = useCallback(
    (goalId: string, amount: number): number => {
      const currentCompanion = companionRef.current
      const targetGoal = futureGoalsRef.current.find((g) => g.id === goalId)
      if (!targetGoal || amount <= 0 || currentCompanion.coins <= 0) {
        return 0
      }

      const remainingNeeded = Math.max(
        0,
        targetGoal.coinTarget - targetGoal.coinsSaved
      )
      const actual = Math.min(amount, currentCompanion.coins, remainingNeeded)
      if (actual <= 0) return 0

      const nowIso = new Date().toISOString()

      setCompanion((prev) => ({
        ...prev,
        coins: Math.max(0, prev.coins - actual),
        lastActive: nowIso,
      }))

      setFutureGoals((prev) =>
        prev.map((goal) =>
          goal.id === goalId
            ? { ...goal, coinsSaved: goal.coinsSaved + actual }
            : goal
        )
      )

      const tx: CoinTransaction = {
        id: `tx-save-${Date.now()}`,
        userId: MOCK_USER_ID,
        amount: -actual,
        reason: `Saved toward ${targetGoal.title}`,
        createdAt: nowIso,
      }
      setTransactions((prev) => [tx, ...prev])

      return actual
    },
    []
  )

  const deleteFutureGoal = useCallback((goalId: string) => {
    setFutureGoals((prev) => prev.filter((goal) => goal.id !== goalId))
  }, [])

  const levelProgress = getLevelProgress(companion.xp)

  return (
    <EconomyContext.Provider
      value={{
        companion,
        levelProgress,
        futureGoals,
        transactions,
        streakClaimed,
        awardFocusSession,
        awardTaskCompletion,
        claimStreakBonus,
        addFutureGoal,
        contributeCoinsToGoal,
        deleteFutureGoal,
      }}
    >
      {children}
    </EconomyContext.Provider>
  )
}

export function useEconomy(): EconomyContextValue {
  const context = useContext(EconomyContext)
  if (!context) {
    throw new Error("useEconomy must be used inside EconomyProvider")
  }
  return context
}
