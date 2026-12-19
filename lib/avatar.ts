import type {
  AvatarPresetId,
  CompanionMood,
  UserAvatarConfig,
  UserProfile,
} from "@/lib/types"
import { MOCK_USER_ID } from "@/lib/mock-data"

export const PROFILE_STORAGE_KEY = "my-learning-tracker:user-profile:v2"

export const AVATAR_PRESET_IDS: AvatarPresetId[] = [
  "boy-hoodie",
  "boy-glasses",
  "girl-sweater",
  "girl-headphones",
]

const VALID_PRESET_IDS = new Set<string>(AVATAR_PRESET_IDS)

const AVATAR_IMAGE_MAP: Record<AvatarPresetId, Record<CompanionMood, string>> = {
  "boy-hoodie": {
    focused: "/avatars/boy-hoodie/happy.jpg",
    sleepy: "/avatars/boy-hoodie/sleepy.jpg",
    uninterested: "/avatars/boy-hoodie/sad.jpg",
    needs_rest: "/avatars/boy-hoodie/unwell.jpg",
  },
  "boy-glasses": {
    focused: "/avatars/boy-glasses/happy.jpg",
    sleepy: "/avatars/boy-glasses/sleepy.jpg",
    uninterested: "/avatars/boy-glasses/sad.jpg",
    needs_rest: "/avatars/boy-glasses/sleepy.jpg",
  },
  "girl-sweater": {
    focused: "/avatars/girl-sweater/happy.jpg",
    sleepy: "/avatars/girl-sweater/happy.jpg",
    uninterested: "/avatars/girl-sweater/happy.jpg",
    needs_rest: "/avatars/girl-sweater/happy.jpg",
  },
  "girl-headphones": {
    focused: "/avatars/girl-headphones/happy.jpg",
    sleepy: "/avatars/girl-headphones/happy.jpg",
    uninterested: "/avatars/girl-headphones/happy.jpg",
    needs_rest: "/avatars/girl-headphones/happy.jpg",
  },
}

export function getAvatarImagePath(
  presetId: AvatarPresetId,
  mood: CompanionMood = "focused"
): string {
  return AVATAR_IMAGE_MAP[presetId][mood]
}

export const INITIAL_USER_PROFILE: UserProfile = {
  id: MOCK_USER_ID,
  displayName: "Alex Rivera",
  email: "alex@learningtracker.app",
  avatarConfig: null,
}

export function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "LT"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length < 2) {
    return "Username must be at least 2 characters."
  }
  if (trimmed.length > 40) {
    return "Username must be 40 characters or fewer."
  }
  return null
}

export function validateOptionalAvatarName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length === 0) return null
  if (trimmed.length < 2) {
    return "Avatar name must be at least 2 characters, or leave blank to use your username."
  }
  if (trimmed.length > 40) {
    return "Avatar name must be 40 characters or fewer."
  }
  return null
}

function parseAvatarConfig(
  value: unknown,
  fallbackName: string
): UserAvatarConfig | null {
  if (!value || typeof value !== "object") return null
  const record = value as Record<string, unknown>
  if (
    typeof record.presetId !== "string" ||
    !VALID_PRESET_IDS.has(record.presetId) ||
    record.finalized !== true
  ) {
    return null
  }

  const avatarName =
    typeof record.avatarName === "string" && record.avatarName.trim().length > 0
      ? record.avatarName.trim()
      : fallbackName

  return {
    presetId: record.presetId as AvatarPresetId,
    avatarName,
    finalized: true,
  }
}

/**
 * Loads the persisted user profile from localStorage if available and valid.
 */
export function loadStoredProfile(): UserProfile | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") return null

    const record = parsed as Record<string, unknown>
    if (typeof record.displayName !== "string") return null

    return {
      id: typeof record.id === "string" ? record.id : MOCK_USER_ID,
      displayName: record.displayName,
      email:
        typeof record.email === "string"
          ? record.email
          : INITIAL_USER_PROFILE.email,
      avatarConfig: parseAvatarConfig(record.avatarConfig, record.displayName),
    }
  } catch {
    return null
  }
}

/**
 * Persists the user profile in localStorage.
 */
export function saveStoredProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}
