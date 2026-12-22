import type {
  CoinTransaction,
  Companion,
  CompanionMood,
  CompanionSpecies,
  EconomyReward,
  FutureGoal,
} from "@/lib/types"
import type { DataResult } from "@/lib/data/topics"
import { getLevelProgress } from "@/lib/companion"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

const COMPANION_COLUMNS =
  "id, user_id, name, species, level, xp, mood, coins, last_active"
const FUTURE_GOAL_COLUMNS = "id, user_id, title, coin_target, coins_saved"
const COIN_TRANSACTION_COLUMNS = "id, user_id, amount, reason, created_at"

interface CompanionRow {
  id: string
  user_id: string
  name: string
  species: string
  level: number
  xp: number
  mood: string
  coins: number
  last_active: string
}

interface FutureGoalRow {
  id: string
  user_id: string
  title: string
  coin_target: number
  coins_saved: number
}

interface CoinTransactionRow {
  id: string
  user_id: string
  amount: number
  reason: string
  created_at: string
}

export interface RewardApplicationResult {
  companion: Companion
  transaction: CoinTransaction | null
}

export interface ContributeGoalResult {
  companion: Companion
  goal: FutureGoal
  transaction: CoinTransaction
  transferred: number
}

const VALID_SPECIES = new Set<CompanionSpecies>(["owl", "fox", "sprout"])
const VALID_MOODS = new Set<CompanionMood>([
  "focused",
  "sleepy",
  "uninterested",
  "needs_rest",
])

function toSpecies(value: string): CompanionSpecies {
  if (VALID_SPECIES.has(value as CompanionSpecies)) {
    return value as CompanionSpecies
  }
  return "owl"
}

function toMood(value: string): CompanionMood {
  if (VALID_MOODS.has(value as CompanionMood)) {
    return value as CompanionMood
  }
  return "focused"
}

function mapCompanionRow(row: CompanionRow): Companion {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    species: toSpecies(row.species),
    level: row.level,
    xp: row.xp,
    mood: toMood(row.mood),
    coins: row.coins,
    lastActive: row.last_active,
  }
}

function mapFutureGoalRow(row: FutureGoalRow): FutureGoal {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    coinTarget: row.coin_target,
    coinsSaved: row.coins_saved,
  }
}

function mapCoinTransactionRow(row: CoinTransactionRow): CoinTransaction {
  return {
    id: row.id,
    userId: row.user_id,
    amount: row.amount,
    reason: row.reason,
    createdAt: row.created_at,
  }
}

/**
 * Fetches the signed-in user's companion row, creating a starter row if none exists yet
 * (useful for test accounts created before the signup trigger migration ran).
 */
export async function getOrCreateCompanion(): Promise<DataResult<Companion>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your companion.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("companion")
      .select(COMPANION_COLUMNS)
      .eq("user_id", claims.sub)
      .maybeSingle()

    if (error) {
      return {
        data: null,
        error: "Could not load your companion right now. Please try again.",
        code: "database_error",
      }
    }

    if (data) {
      return {
        data: mapCompanionRow(data as CompanionRow),
        error: null,
      }
    }

    const { data: created, error: insertError } = await supabase
      .from("companion")
      .insert({
        user_id: claims.sub,
        name: "Lumi",
        species: "owl",
        level: 1,
        xp: 0,
        mood: "focused",
        coins: 0,
      })
      .select(COMPANION_COLUMNS)
      .single()

    if (insertError || !created) {
      return {
        data: null,
        error: "Could not initialize your companion. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapCompanionRow(created as CompanionRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Fetches all future goals belonging to the signed-in user, newest first.
 */
export async function getFutureGoals(): Promise<DataResult<FutureGoal[]>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your future goals.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("future_goals")
      .select(FUTURE_GOAL_COLUMNS)
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })

    if (error) {
      return {
        data: null,
        error: "Could not load your future goals right now. Please try again.",
        code: "database_error",
      }
    }

    const rows = (data ?? []) as FutureGoalRow[]
    return {
      data: rows.map(mapFutureGoalRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Fetches recent coin transactions belonging to the signed-in user, newest first.
 */
export async function getCoinTransactions(): Promise<
  DataResult<CoinTransaction[]>
> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Please sign in to view your coin activity.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("coin_transactions")
      .select(COIN_TRANSACTION_COLUMNS)
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })
      .limit(50)

    if (error) {
      return {
        data: null,
        error: "Could not load your coin activity right now. Please try again.",
        code: "database_error",
      }
    }

    const rows = (data ?? []) as CoinTransactionRow[]
    return {
      data: rows.map(mapCoinTransactionRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Applies a server-calculated coin/XP reward to the signed-in user's companion
 * and records the corresponding positive ledger entry.
 */
export async function applyCompanionReward(
  reward: EconomyReward,
  reason: string
): Promise<DataResult<RewardApplicationResult>> {
  try {
    if (reward.coins <= 0 && reward.xp <= 0) {
      const currentResult = await getOrCreateCompanion()
      if (currentResult.error || !currentResult.data) {
        return {
          data: null,
          error: currentResult.error ?? "Could not load companion.",
          code: currentResult.code ?? "database_error",
        }
      }
      return {
        data: { companion: currentResult.data, transaction: null },
        error: null,
      }
    }

    const companionResult = await getOrCreateCompanion()
    if (companionResult.error || !companionResult.data) {
      return {
        data: null,
        error: companionResult.error ?? "Could not load companion.",
        code: companionResult.code ?? "database_error",
      }
    }

    const current = companionResult.data
    const nextCoins = Math.max(0, current.coins + reward.coins)
    const nextXp = Math.max(0, current.xp + reward.xp)
    const nextLevel = getLevelProgress(nextXp).level
    const nowIso = new Date().toISOString()

    const supabase = await createClient()
    const { data: updatedRow, error: updateError } = await supabase
      .from("companion")
      .update({
        coins: nextCoins,
        xp: nextXp,
        level: nextLevel,
        last_active: nowIso,
      })
      .eq("id", current.id)
      .eq("user_id", current.userId)
      .select(COMPANION_COLUMNS)
      .single()

    if (updateError || !updatedRow) {
      return {
        data: null,
        error: "Could not update your companion balance. Please try again.",
        code: "database_error",
      }
    }

    let transaction: CoinTransaction | null = null
    if (reward.coins !== 0) {
      const { data: txRow, error: txError } = await supabase
        .from("coin_transactions")
        .insert({
          user_id: current.userId,
          amount: reward.coins,
          reason: reason.slice(0, 200),
        })
        .select(COIN_TRANSACTION_COLUMNS)
        .single()

      if (txError || !txRow) {
        return {
          data: null,
          error: "Coins updated, but the activity log entry could not be saved.",
          code: "database_error",
        }
      }

      transaction = mapCoinTransactionRow(txRow as CoinTransactionRow)
    }

    return {
      data: {
        companion: mapCompanionRow(updatedRow as CompanionRow),
        transaction,
      },
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Creates a new future goal owned by the signed-in user.
 */
export async function createFutureGoal(
  title: string,
  coinTarget: number
): Promise<DataResult<FutureGoal>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Your session has expired. Please sign in again.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("future_goals")
      .insert({
        user_id: claims.sub,
        title,
        coin_target: coinTarget,
        coins_saved: 0,
      })
      .select(FUTURE_GOAL_COLUMNS)
      .single()

    if (error || !data) {
      return {
        data: null,
        error: "Could not create this future goal. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: mapFutureGoalRow(data as FutureGoalRow),
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Transfers coins from the companion wallet to a future goal and records the transaction.
 */
export async function contributeCoinsToGoal(
  goalId: string,
  requestedAmount: number
): Promise<DataResult<ContributeGoalResult>> {
  try {
    const companionResult = await getOrCreateCompanion()
    if (companionResult.error || !companionResult.data) {
      return {
        data: null,
        error: companionResult.error ?? "Could not load companion wallet.",
        code: companionResult.code ?? "database_error",
      }
    }

    const currentCompanion = companionResult.data
    const supabase = await createClient()

    const { data: goalData, error: goalFetchError } = await supabase
      .from("future_goals")
      .select(FUTURE_GOAL_COLUMNS)
      .eq("id", goalId)
      .eq("user_id", currentCompanion.userId)
      .single()

    if (goalFetchError || !goalData) {
      return {
        data: null,
        error: "Could not find this future goal. Please refresh and try again.",
        code: "database_error",
      }
    }

    const targetGoal = mapFutureGoalRow(goalData as FutureGoalRow)
    const remainingNeeded = Math.max(
      0,
      targetGoal.coinTarget - targetGoal.coinsSaved
    )
    const transferred = Math.min(
      requestedAmount,
      currentCompanion.coins,
      remainingNeeded
    )

    if (transferred <= 0) {
      return {
        data: null,
        error: "No coins available to transfer for this goal.",
        code: "database_error",
      }
    }

    const nowIso = new Date().toISOString()

    const { data: updatedCompanionRow, error: companionUpdateError } =
      await supabase
        .from("companion")
        .update({
          coins: Math.max(0, currentCompanion.coins - transferred),
          last_active: nowIso,
        })
        .eq("id", currentCompanion.id)
        .eq("user_id", currentCompanion.userId)
        .select(COMPANION_COLUMNS)
        .single()

    if (companionUpdateError || !updatedCompanionRow) {
      return {
        data: null,
        error: "Could not update your coin wallet. Please try again.",
        code: "database_error",
      }
    }

    const { data: updatedGoalRow, error: goalUpdateError } = await supabase
      .from("future_goals")
      .update({
        coins_saved: targetGoal.coinsSaved + transferred,
      })
      .eq("id", targetGoal.id)
      .eq("user_id", currentCompanion.userId)
      .select(FUTURE_GOAL_COLUMNS)
      .single()

    if (goalUpdateError || !updatedGoalRow) {
      return {
        data: null,
        error: "Wallet updated, but saving to the goal failed. Please refresh.",
        code: "database_error",
      }
    }

    const { data: txRow, error: txError } = await supabase
      .from("coin_transactions")
      .insert({
        user_id: currentCompanion.userId,
        amount: -transferred,
        reason: `Saved toward ${targetGoal.title}`.slice(0, 200),
      })
      .select(COIN_TRANSACTION_COLUMNS)
      .single()

    if (txError || !txRow) {
      return {
        data: null,
        error: "Goal updated, but the transaction log could not be saved.",
        code: "database_error",
      }
    }

    return {
      data: {
        companion: mapCompanionRow(updatedCompanionRow as CompanionRow),
        goal: mapFutureGoalRow(updatedGoalRow as FutureGoalRow),
        transaction: mapCoinTransactionRow(txRow as CoinTransactionRow),
        transferred,
      },
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}

/**
 * Deletes a future goal owned by the signed-in user.
 */
export async function deleteFutureGoal(
  goalId: string
): Promise<DataResult<{ id: string }>> {
  try {
    const claims = await getCurrentAuthClaims()
    if (!claims) {
      return {
        data: null,
        error: "Your session has expired. Please sign in again.",
        code: "unauthenticated",
      }
    }

    const supabase = await createClient()
    const { error } = await supabase
      .from("future_goals")
      .delete()
      .eq("id", goalId)
      .eq("user_id", claims.sub)

    if (error) {
      return {
        data: null,
        error: "Could not remove this future goal. Please try again.",
        code: "database_error",
      }
    }

    return {
      data: { id: goalId },
      error: null,
    }
  } catch {
    return {
      data: null,
      error: "Could not connect to the database. Please try again.",
      code: "database_error",
    }
  }
}
