"use client"

import * as React from "react"
import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react"
import type { AvatarPresetId, UserProfile } from "@/lib/types"
import {
  INITIAL_USER_PROFILE,
  PROFILE_STORAGE_KEY,
  loadStoredProfile,
  saveStoredProfile,
} from "@/lib/avatar"

interface ProfileContextValue {
  profile: UserProfile
  isAvatarFinalized: boolean
  isHydrated: boolean
  finalizeProfileAvatar: (
    displayName: string,
    presetId: AvatarPresetId,
    avatarName?: string
  ) => void
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

const listeners = new Set<() => void>()
let cachedRaw: string | null | undefined
let cachedProfile: UserProfile = INITIAL_USER_PROFILE

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribeProfile(listener: () => void): () => void {
  listeners.add(listener)

  function handleStorage(event: StorageEvent) {
    if (event.key === PROFILE_STORAGE_KEY) {
      cachedRaw = undefined
      emitChange()
    }
  }

  window.addEventListener("storage", handleStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", handleStorage)
  }
}

function getClientSnapshot(): UserProfile {
  if (typeof window === "undefined") {
    return INITIAL_USER_PROFILE
  }

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (raw === cachedRaw) {
      return cachedProfile
    }
    cachedRaw = raw
    cachedProfile = loadStoredProfile() ?? INITIAL_USER_PROFILE
    return cachedProfile
  } catch {
    return INITIAL_USER_PROFILE
  }
}

function getServerSnapshot(): UserProfile {
  return INITIAL_USER_PROFILE
}

const emptySubscribe = () => () => {}

/**
 * Provides user profile state and enforces permanent one-time avatar finalization.
 */
export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const profile = useSyncExternalStore(
    subscribeProfile,
    getClientSnapshot,
    getServerSnapshot
  )
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const finalizeProfileAvatar = useCallback(
    (
      displayName: string,
      presetId: AvatarPresetId,
      avatarName?: string
    ) => {
      const current = getClientSnapshot()
      // Once finalized, the avatar stays permanent and cannot be overwritten.
      if (current.avatarConfig?.finalized) {
        return
      }

      const trimmedDisplayName = displayName.trim()
      const resolvedAvatarName = avatarName?.trim() || trimmedDisplayName

      const nextProfile: UserProfile = {
        ...current,
        displayName: trimmedDisplayName,
        avatarConfig: {
          presetId,
          avatarName: resolvedAvatarName,
          finalized: true,
        },
      }

      saveStoredProfile(nextProfile)
      cachedRaw = undefined
      emitChange()
    },
    []
  )

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isAvatarFinalized: Boolean(profile.avatarConfig?.finalized),
        isHydrated,
        finalizeProfileAvatar,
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
