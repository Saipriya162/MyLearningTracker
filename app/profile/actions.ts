"use server"

import { revalidatePath } from "next/cache"
import type { AvatarPresetId, FocusTimerSettings } from "@/lib/types"
import {
  AVATAR_PRESET_IDS,
  validateDisplayName,
  validateOptionalAvatarName,
} from "@/lib/avatar"
import { validateTimerDurations } from "@/lib/focus-timer"
import type { DataResult } from "@/lib/data/topics"
import {
  finalizeProfileAvatarInDb,
  getProfileAndSettings,
  updateTimerSettingsInDb,
  type ProfileAndSettingsData,
} from "@/lib/data/profile"

const VALID_PRESET_IDS = new Set<string>(AVATAR_PRESET_IDS)

/**
 * Loads the signed-in user's profile, avatar lock state, and Focus Timer settings.
 */
export async function loadProfileAndSettingsAction(): Promise<
  DataResult<ProfileAndSettingsData>
> {
  return getProfileAndSettings()
}

/**
 * Validates and permanently saves the user's display name and avatar choice.
 */
export async function finalizeProfileAvatarAction(input: {
  displayName: string
  presetId: AvatarPresetId
  avatarName?: string
}): Promise<DataResult<ProfileAndSettingsData>> {
  const displayNameError = validateDisplayName(input.displayName)
  if (displayNameError) {
    return { data: null, error: displayNameError, code: "database_error" }
  }

  const rawAvatarName = input.avatarName ?? ""
  const avatarNameError = validateOptionalAvatarName(rawAvatarName)
  if (avatarNameError) {
    return { data: null, error: avatarNameError, code: "database_error" }
  }

  if (!VALID_PRESET_IDS.has(input.presetId)) {
    return {
      data: null,
      error: "Please choose a valid avatar option.",
      code: "database_error",
    }
  }

  const trimmedDisplayName = input.displayName.trim()
  const resolvedAvatarName = rawAvatarName.trim() || trimmedDisplayName

  const result = await finalizeProfileAvatarInDb({
    displayName: trimmedDisplayName,
    presetId: input.presetId,
    avatarName: resolvedAvatarName,
  })

  if (!result.error) {
    revalidatePath("/")
    revalidatePath("/profile")
    revalidatePath("/goals")
    revalidatePath("/settings")
  }

  return result
}

/**
 * Validates and saves Focus Timer durations and toggles to `public.profiles`.
 */
export async function updateTimerSettingsAction(
  settings: FocusTimerSettings
): Promise<DataResult<FocusTimerSettings>> {
  const validation = validateTimerDurations({
    focus: String(settings.durations.focus),
    short_break: String(settings.durations.short_break),
    long_break: String(settings.durations.long_break),
  })

  if (!validation.isValid || !validation.durations) {
    const firstError =
      validation.errors.focus ??
      validation.errors.short_break ??
      validation.errors.long_break ??
      "Please enter valid timer durations between 1 and 180 minutes."
    return { data: null, error: firstError, code: "database_error" }
  }

  const sanitized: FocusTimerSettings = {
    durations: validation.durations,
    autoSwitch: Boolean(settings.autoSwitch),
    soundEnabled: Boolean(settings.soundEnabled),
  }

  const result = await updateTimerSettingsInDb(sanitized)

  if (!result.error) {
    revalidatePath("/settings")
    revalidatePath("/planner")
  }

  return result
}
