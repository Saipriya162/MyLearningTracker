"use server"

import { revalidatePath } from "next/cache"
import type { CoinTransaction, Companion, FutureGoal } from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import {
  applyCompanionReward,
  contributeCoinsToGoal,
  createFutureGoal,
  deleteFutureGoal,
  getCoinTransactions,
  getFutureGoals,
  getOrCreateCompanion,
  type ContributeGoalResult,
  type RewardApplicationResult,
} from "@/lib/data/economy"
import {
  calculateFocusReward,
  calculateStreakReward,
  calculateTaskCompletionReward,
  validateFutureGoalForm,
} from "@/lib/companion"

export interface EconomyLoadResult {
  companion: Companion | null
  futureGoals: FutureGoal[]
  transactions: CoinTransaction[]
  error: string | null
}

function revalidateEconomyRoutes() {
  revalidatePath("/")
  revalidatePath("/goals")
  revalidatePath("/profile")
}

/**
 * Loads the signed-in user's companion, future goals, and coin transactions.
 */
export async function loadEconomyDataAction(): Promise<EconomyLoadResult> {
  const [companionResult, goalsResult, txResult] = await Promise.all([
    getOrCreateCompanion(),
    getFutureGoals(),
    getCoinTransactions(),
  ])

  const firstError =
    companionResult.error ?? goalsResult.error ?? txResult.error ?? null

  return {
    companion: companionResult.data,
    futureGoals: goalsResult.data ?? [],
    transactions: txResult.data ?? [],
    error: firstError,
  }
}

/**
 * Server Action that awards companion coins and XP for completed focus minutes.
 */
export async function awardFocusRewardAction(
  minutes: number
): Promise<DataResult<RewardApplicationResult>> {
  const safeMinutes = Number.isFinite(minutes) ? Math.floor(minutes) : 0
  if (safeMinutes <= 0 || safeMinutes > 480) {
    return {
      data: null,
      error: "Invalid focus duration for reward.",
      code: "database_error",
    }
  }

  const reward = calculateFocusReward(safeMinutes)
  const result = await applyCompanionReward(
    reward,
    `Completed ${safeMinutes}m focus session`
  )
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}

/**
 * Server Action that awards companion coins and XP for completing a planner task.
 */
export async function awardTaskRewardAction(
  taskTitle: string
): Promise<DataResult<RewardApplicationResult>> {
  const safeTitle = taskTitle.trim().slice(0, 120) || "Study task"
  const reward = calculateTaskCompletionReward()
  const result = await applyCompanionReward(
    reward,
    `Completed task: ${safeTitle}`
  )
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}

/**
 * Server Action that awards companion coins and XP for a streak bonus claim.
 */
export async function claimStreakBonusAction(
  streakDays: number
): Promise<DataResult<RewardApplicationResult>> {
  const safeDays = Number.isFinite(streakDays) ? Math.floor(streakDays) : 0
  if (safeDays <= 0 || safeDays > 3650) {
    return {
      data: null,
      error: "Invalid streak length for bonus claim.",
      code: "database_error",
    }
  }

  const reward = calculateStreakReward(safeDays)
  const result = await applyCompanionReward(
    reward,
    `Claimed ${safeDays}-day streak bonus`
  )
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}

/**
 * Server Action that validates and creates a new future goal for the signed-in user.
 */
export async function createFutureGoalAction(
  title: string,
  coinTarget: number
): Promise<DataResult<FutureGoal>> {
  const validation = validateFutureGoalForm({
    title,
    coinTarget: String(coinTarget),
  })

  if (!validation.isValid || !validation.sanitized) {
    return {
      data: null,
      error:
        validation.errors.title ??
        validation.errors.coinTarget ??
        "Please check your goal details and try again.",
      code: "database_error",
    }
  }

  const result = await createFutureGoal(
    validation.sanitized.title,
    validation.sanitized.coinTarget
  )
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}

/**
 * Server Action that moves coins from the companion wallet to a future goal.
 */
export async function contributeCoinsToGoalAction(
  goalId: string,
  amount: number
): Promise<DataResult<ContributeGoalResult>> {
  if (!goalId.trim()) {
    return {
      data: null,
      error: "Invalid future goal ID.",
      code: "database_error",
    }
  }

  const safeAmount = Number.isFinite(amount) ? Math.floor(amount) : 0
  if (safeAmount <= 0 || safeAmount > 50000) {
    return {
      data: null,
      error: "Contribution amount must be a positive whole number.",
      code: "database_error",
    }
  }

  const result = await contributeCoinsToGoal(goalId, safeAmount)
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}

/**
 * Server Action that deletes a future goal owned by the signed-in user.
 */
export async function deleteFutureGoalAction(
  goalId: string
): Promise<DataResult<{ id: string }>> {
  if (!goalId.trim()) {
    return {
      data: null,
      error: "Invalid future goal ID.",
      code: "database_error",
    }
  }

  const result = await deleteFutureGoal(goalId)
  if (!result.error) {
    revalidateEconomyRoutes()
  }
  return result
}
