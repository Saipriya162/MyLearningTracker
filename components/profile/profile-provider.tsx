"use client"

import * as React from "react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import type { AvatarPresetId, FocusTimerSettings, UserProfile } from "@/lib/types"
import { DEFAULT_TIMER_DURATIONS } from "@/lib/focus-timer"
import {
  finalizeProfileAvatarAction,
  loadProfileAndSettingsAction,
  updateTimerSettingsAction,
} from "@/app/profile/actions"

const EMPTY_PROFILE: UserProfile = {
  id: "",
  displayName: "",
  email: "",
  avatarConfig: null,
}

const DEFAULT_TIMER_SETTINGS: FocusTimerSettings = {
  durations: DEFAULT_TIMER_DURATIONS,
  autoSwitch: true,
  soundEnabled: true,
}

interface ProfileContextValue {
  profile: UserProfile
  timerSettings: FocusTimerSettings
  isAvatarFinalized: boolean
  isHydrated: boolean
  isLoading: boolean
  loadError: string | null
  retryLoadProfile: () => void
  finalizeProfileAvatar: (
    displayName: string,
    presetId: AvatarPresetId,
    avatarName?: string
  ) => Promise<string | null>
  saveTimerSettings: (
    nextSettings: FocusTimerSettings
  ) => Promise<string | null>
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

/**
 * Provides Supabase-backed profile, permanent avatar lock, and Focus Timer settings.
 */
export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(EMPTY_PROFILE)
  const [timerSettings, setTimerSettings] = useState<FocusTimerSettings>(
    DEFAULT_TIMER_SETTINGS
  )
  const [isLoading, setIsLoading] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    loadProfileAndSettingsAction()
      .then((result) => {
        if (!active) return
        if (result.error !== null) {
          setLoadError(result.error)
          return
        }
        setProfile(result.data.profile)
        setTimerSettings(result.data.timerSettings)
        setLoadError(null)
      })
      .catch(() => {
        if (!active) return
        setLoadError(
          "Could not load your profile right now. Please try again."
        )
      })
      .finally(() => {
        if (!active) return
        setIsLoading(false)
        setIsHydrated(true)
      })

    return () => {
      active = false
    }
  }, [])

  const retryLoadProfile = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)

    loadProfileAndSettingsAction()
      .then((result) => {
        if (result.error !== null) {
          setLoadError(result.error)
          return
        }
        setProfile(result.data.profile)
        setTimerSettings(result.data.timerSettings)
        setLoadError(null)
      })
      .catch(() => {
        setLoadError(
          "Could not load your profile right now. Please try again."
        )
      })
      .finally(() => {
        setIsLoading(false)
        setIsHydrated(true)
      })
  }, [])

  const finalizeProfileAvatar = useCallback(
    async (
      displayName: string,
      presetId: AvatarPresetId,
      avatarName?: string
    ): Promise<string | null> => {
      if (profile.avatarConfig?.finalized) {
        return null
      }

      try {
        const result = await finalizeProfileAvatarAction({
          displayName,
          presetId,
          avatarName,
        })

        if (result.error !== null) {
          return result.error
        }

        setProfile(result.data.profile)
        setTimerSettings(result.data.timerSettings)
        setLoadError(null)
        return null
      } catch {
        return "Could not save your avatar choice right now. Please try again."
      }
    },
    [profile.avatarConfig?.finalized]
  )

  const saveTimerSettings = useCallback(
    async (nextSettings: FocusTimerSettings): Promise<string | null> => {
      try {
        const result = await updateTimerSettingsAction(nextSettings)
        if (result.error !== null) {
          return result.error
        }

        setTimerSettings(result.data)
        return null
      } catch {
        return "Could not save your timer preferences right now. Please try again."
      }
    },
    []
  )

  return (
    <ProfileContext.Provider
      value={{
        profile,
        timerSettings,
        isAvatarFinalized: Boolean(profile.avatarConfig?.finalized),
        isHydrated,
        isLoading,
        loadError,
        retryLoadProfile,
        finalizeProfileAvatar,
        saveTimerSettings,
      }}
    >
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext)
  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider")
  }
  return context
}
