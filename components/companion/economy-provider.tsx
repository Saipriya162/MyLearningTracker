"use client"

import * as React from "react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
import {
  awardFocusRewardAction,
  awardTaskRewardAction,
  claimStreakBonusAction,
  contributeCoinsToGoalAction,
  createFutureGoalAction,
  deleteFutureGoalAction,
  loadEconomyDataAction,
} from "@/app/companion/actions"
import {
  calculateFocusReward,
  calculateStreakReward,
  calculateTaskCompletionReward,
  getLevelProgress,
} from "@/lib/companion"

const EMPTY_COMPANION: Companion = {
  id: "",
  userId: "",
  name: "Lumi",
  species: "owl",
  level: 1,
  xp: 0,
  mood: "focused",
  coins: 0,
  lastActive: "",
}

interface EconomyContextValue {
  companion: Companion
  levelProgress: LevelProgress
  futureGoals: FutureGoal[]
  transactions: CoinTransaction[]
  streakClaimed: boolean
  isLoading: boolean
  loadError: string | null
  actionError: string | null
  retryLoad: () => void
  dismissActionError: () => void
  awardFocusSession: (minutes: number) => EconomyReward
  awardTaskCompletion: (taskId: string, taskTitle: string) => EconomyReward | null
  claimStreakBonus: (streakDays: number) => Promise<{
    reward: EconomyReward | null
    error: string | null
  }>
  addFutureGoal: (title: string, coinTarget: number) => Promise<string | null>
  contributeCoinsToGoal: (
    goalId: string,
    amount: number
  ) => Promise<{ transferred: number; error: string | null }>
  deleteFutureGoal: (goalId: string) => Promise<string | null>
}

const EconomyContext = createContext<EconomyContextValue | null>(null)

interface EconomyProviderProps {
  initialCompanion?: Companion
  initialFutureGoals?: FutureGoal[]
  initialTransactions?: CoinTransaction[]
  children: React.ReactNode
}

/**
 * Shared state for companion coins, XP/levels, coin transactions, and future goals
 * backed by Supabase Server Actions.
 */
export function EconomyProvider({
  initialCompanion,
  initialFutureGoals = [],
  initialTransactions = [],
  children,
}: EconomyProviderProps) {
  const [companion, setCompanion] = useState<Companion>(
    initialCompanion ?? EMPTY_COMPANION
  )
  const [futureGoals, setFutureGoals] =
    useState<FutureGoal[]>(initialFutureGoals)
  const [transactions, setTransactions] =
    useState<CoinTransaction[]>(initialTransactions)
  const [streakClaimed, setStreakClaimed] = useState(false)
  const [isLoading, setIsLoading] = useState<boolean>(!initialCompanion)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const awardedTaskIdsRef = useRef<Set<string>>(new Set())

  const applyLoadedResult = useCallback(
    (result: Awaited<ReturnType<typeof loadEconomyDataAction>>) => {
      if (result.companion) {
        setCompanion(result.companion)
      }
      setFutureGoals(result.futureGoals)
      setTransactions(result.transactions)
      setLoadError(result.error)
    },
    []
  )

  useEffect(() => {
    let active = true

    loadEconomyDataAction()
      .then((result) => {
        if (!active) return
        applyLoadedResult(result)
      })
      .catch(() => {
        if (!active) return
        setLoadError(
          "Could not load your companion and coin data. Please try again."
        )
      })
      .finally(() => {
        if (!active) return
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [applyLoadedResult])

  const retryLoad = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)

    loadEconomyDataAction()
      .then((result) => {
        applyLoadedResult(result)
      })
      .catch(() => {
        setLoadError(
          "Could not load your companion and coin data. Please try again."
        )
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [applyLoadedResult])

  const dismissActionError = useCallback(() => {
    setActionError(null)
  }, [])

  const awardFocusSession = useCallback((minutes: number): EconomyReward => {
    const reward = calculateFocusReward(minutes)
    setActionError(null)

    awardFocusRewardAction(minutes)
      .then((result) => {
        if (result.error || !result.data) {
          setActionError(
            result.error ?? "Could not save focus reward. Please try again."
          )
          return
        }
        const saved = result.data
        setCompanion(saved.companion)
        if (saved.transaction) {
          const tx = saved.transaction
          setTransactions((prev) => [tx, ...prev])
        }
      })
      .catch(() => {
        setActionError("Could not save focus reward. Please try again.")
      })

    return reward
  }, [])

  const awardTaskCompletion = useCallback(
    (taskId: string, taskTitle: string): EconomyReward | null => {
      if (awardedTaskIdsRef.current.has(taskId)) {
        return null
      }
      awardedTaskIdsRef.current.add(taskId)
      const reward = calculateTaskCompletionReward()
      setActionError(null)

      awardTaskRewardAction(taskTitle)
        .then((result) => {
          if (result.error || !result.data) {
            awardedTaskIdsRef.current.delete(taskId)
            setActionError(
              result.error ?? "Could not save task reward. Please try again."
            )
            return
          }
          const saved = result.data
          setCompanion(saved.companion)
          if (saved.transaction) {
            const tx = saved.transaction
            setTransactions((prev) => [tx, ...prev])
          }
        })
        .catch(() => {
          awardedTaskIdsRef.current.delete(taskId)
          setActionError("Could not save task reward. Please try again.")
        })

      return reward
    },
    []
  )

  const claimStreakBonus = useCallback(
    async (
      streakDays: number
    ): Promise<{ reward: EconomyReward | null; error: string | null }> => {
      if (streakClaimed || streakDays <= 0) {
        return { reward: null, error: null }
      }

      setActionError(null)
      const result = await claimStreakBonusAction(streakDays)
      if (result.error || !result.data) {
        const message =
          result.error ?? "Could not claim your streak bonus. Please try again."
        setActionError(message)
        return { reward: null, error: message }
      }

      const saved = result.data
      setStreakClaimed(true)
      setCompanion(saved.companion)
      if (saved.transaction) {
        const tx = saved.transaction
        setTransactions((prev) => [tx, ...prev])
      }
      return { reward: calculateStreakReward(streakDays), error: null }
    },
    [streakClaimed]
  )

  const addFutureGoal = useCallback(
    async (title: string, coinTarget: number): Promise<string | null> => {
      setActionError(null)
      const result = await createFutureGoalAction(title, coinTarget)
      if (result.error || !result.data) {
        return (
          result.error ?? "Could not create this future goal. Please try again."
        )
      }

      const created = result.data
      setFutureGoals((prev) => [created, ...prev])
      return null
    },
    []
  )

  const contributeCoinsToGoal = useCallback(
    async (
      goalId: string,
      amount: number
    ): Promise<{ transferred: number; error: string | null }> => {
      setActionError(null)
      const result = await contributeCoinsToGoalAction(goalId, amount)
      if (result.error || !result.data) {
        const message =
          result.error ?? "Could not save coins toward this goal."
        setActionError(message)
        retryLoad()
        return { transferred: 0, error: message }
      }

      const saved = result.data
      setCompanion(saved.companion)
      setFutureGoals((prev) =>
        prev.map((goal) => (goal.id === saved.goal.id ? saved.goal : goal))
      )
      setTransactions((prev) => [saved.transaction, ...prev])
      return { transferred: saved.transferred, error: null }
    },
    [retryLoad]
  )

  const deleteFutureGoal = useCallback(
    async (goalId: string): Promise<string | null> => {
      setActionError(null)
      const result = await deleteFutureGoalAction(goalId)
      if (result.error) {
        return result.error
      }

      setFutureGoals((prev) => prev.filter((goal) => goal.id !== goalId))
      return null
    },
    []
  )

  const levelProgress = getLevelProgress(companion.xp)

  return (
    <EconomyContext.Provider
      value={{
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
