"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { GraduationCap } from "lucide-react"
import type { AvatarPresetId, CompanionMood } from "@/lib/types"
import { getAvatarImagePath } from "@/lib/avatar"
import {
  getCompanionMood,
  getCompanionMoodInputFromData,
} from "@/lib/companion"
import { useEconomy } from "@/components/companion/economy-provider"
import { PersonalAvatar } from "@/components/companion/personal-avatar"
import { useFocusTimer } from "@/components/focus/focus-timer-provider"
import { useProfile } from "@/components/profile/profile-provider"

export const WELCOME_SPLASH_STORAGE_KEY = "mlt-welcome-splash-seen"
export const WELCOME_SPLASH_ATTR = "data-welcome-splash"

const SPLASH_DURATION_MS = 1800
const SPLASH_FADE_MS = 350
const DATA_WAIT_TIMEOUT_MS = 4500

type SplashData =
  | {
      kind: "avatar"
      presetId: AvatarPresetId
      mood: CompanionMood
      displayName: string
    }
  | {
      kind: "logo"
    }

function clearPendingAttribute(): void {
  if (typeof document !== "undefined") {
    document.documentElement.removeAttribute(WELCOME_SPLASH_ATTR)
  }
}

function readSplashSeen(): boolean | null {
  try {
    return window.sessionStorage.getItem(WELCOME_SPLASH_STORAGE_KEY) === "1"
  } catch {
    return null
  }
}

function markSplashSeen(): boolean {
  try {
    window.sessionStorage.setItem(WELCOME_SPLASH_STORAGE_KEY, "1")
    return true
  } catch {
    return false
  }
}

function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
  } catch {
    return false
  }
}

function isDevSplashOverride(): boolean {
  if (process.env.NODE_ENV !== "development") return false
  if (typeof window === "undefined") return false
  try {
    return new URLSearchParams(window.location.search).get("splash") === "1"
  } catch {
    return false
  }
}

function logDevSkip(reason: string): void {
  if (isDevSplashOverride()) {
    console.warn(`[WelcomeSplash] Skipped (${reason})`)
  }
}

/**
 * Full-screen pure-black welcome splash rendered once per browser session
 * for signed-in users. Reuses real Supabase-backed profile, companion, and
 * focus session data already loaded by AppShell providers.
 */
export function WelcomeSplash() {
  const {
    profile,
    isAvatarFinalized,
    isHydrated,
    loadError: profileError,
  } = useProfile()
  const {
    companion,
    isLoading: isEconomyLoading,
    loadError: economyError,
  } = useEconomy()
  const { sessions, isLoadingSessions, sessionsError } = useFocusTimer()

  const [splashData, setSplashData] = useState<SplashData | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  const settledRef = useRef(false)
  const showingRef = useRef(false)
  const waitTimerRef = useRef<number | null>(null)
  const autoHideTimerRef = useRef<number | null>(null)
  const unmountClearTimerRef = useRef<number | null>(null)

  const clearWaitTimer = useCallback(() => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current)
      waitTimerRef.current = null
    }
  }, [])

  const clearAutoHideTimer = useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current)
      autoHideTimerRef.current = null
    }
  }, [])

  const skipSilently = useCallback(
    (reason?: string) => {
      if (settledRef.current) return
      settledRef.current = true
      if (reason) logDevSkip(reason)
      clearWaitTimer()
      clearAutoHideTimer()
      clearPendingAttribute()
    },
    [clearAutoHideTimer, clearWaitTimer]
  )

  const dismiss = useCallback(() => {
    clearAutoHideTimer()
    clearPendingAttribute()
    setIsVisible(false)
  }, [clearAutoHideTimer])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault()
        dismiss()
      }
    },
    [dismiss]
  )

  // Initial eligibility check + safety wait timeout so the user is never stuck.
  useEffect(() => {
    if (settledRef.current || showingRef.current) return

    const forceShow = isDevSplashOverride()
    if (!forceShow) {
      const seen = readSplashSeen()
      if (seen === null || seen === true || prefersReducedMotion()) {
        skipSilently()
        return
      }
    }

    if (waitTimerRef.current === null) {
      waitTimerRef.current = window.setTimeout(() => {
        if (!showingRef.current) {
          skipSilently("timed out waiting for profile/session data")
        }
      }, DATA_WAIT_TIMEOUT_MS)
    }

    return () => {
      clearWaitTimer()
    }
  }, [clearWaitTimer, skipSilently])

  // Cleanup on unmount (deferred by a tick so React Strict Mode remounts
  // in dev do not strip the pre-paint shield before data finishes loading).
  useEffect(() => {
    if (unmountClearTimerRef.current !== null) {
      window.clearTimeout(unmountClearTimerRef.current)
      unmountClearTimerRef.current = null
    }
    return () => {
      clearWaitTimer()
      clearAutoHideTimer()
      unmountClearTimerRef.current = window.setTimeout(() => {
        unmountClearTimerRef.current = null
        clearPendingAttribute()
      }, 0)
    }
  }, [clearAutoHideTimer, clearWaitTimer])

  // Resolve real user data and preload the avatar image before revealing the overlay.
  useEffect(() => {
    if (settledRef.current || showingRef.current) return
    if (!isHydrated) return

    const forceShow = isDevSplashOverride()

    if (profileError !== null || !profile.id) {
      skipSilently(profileError ?? "missing profile.id")
      return
    }

    const hasAvatar = isAvatarFinalized && profile.avatarConfig !== null

    if (!hasAvatar) {
      let active = true
      const frameId = window.requestAnimationFrame(() => {
        if (!active || settledRef.current || showingRef.current) return
        if (!forceShow && !markSplashSeen()) {
          skipSilently("could not write sessionStorage")
          return
        }
        showingRef.current = true
        settledRef.current = true
        clearWaitTimer()
        setSplashData({ kind: "logo" })
        setIsVisible(true)
      })
      return () => {
        active = false
        window.cancelAnimationFrame(frameId)
      }
    }

    // Sessions alone are enough to compute mood; only wait for EconomyProvider
    // if loading sessions failed and we need companion.mood as fallback.
    if (isLoadingSessions && sessionsError === null) return
    if (sessionsError !== null && isEconomyLoading && economyError === null) {
      return
    }

    if (sessionsError !== null && (economyError !== null || !companion.id)) {
      skipSilently("both sessions and companion failed to load")
      return
    }

    const todayDate = new Date().toISOString().slice(0, 10)
    const mood: CompanionMood =
      sessionsError === null
        ? getCompanionMood(getCompanionMoodInputFromData(sessions, todayDate))
        : companion.mood

    const avatarConfig = profile.avatarConfig
    if (!avatarConfig) {
      skipSilently("missing avatarConfig")
      return
    }

    const displayName = profile.displayName.trim()
    const imageSrc = getAvatarImagePath(avatarConfig.presetId, mood)
    let active = true

    const revealAvatar = () => {
      if (!active || settledRef.current || showingRef.current) return
      if (!forceShow && !markSplashSeen()) {
        skipSilently("could not write sessionStorage")
        return
      }
      showingRef.current = true
      settledRef.current = true
      clearWaitTimer()
      setSplashData({
        kind: "avatar",
        presetId: avatarConfig.presetId,
        mood,
        displayName,
      })
      setIsVisible(true)
    }

    const preloader = new window.Image()
    preloader.onload = revealAvatar
    preloader.onerror = () => {
      if (!active || settledRef.current || showingRef.current) return
      skipSilently(`failed to preload avatar image: ${imageSrc}`)
    }
    preloader.src = imageSrc

    if (preloader.complete && preloader.naturalWidth > 0) {
      const frameId = window.requestAnimationFrame(revealAvatar)
      return () => {
        active = false
        window.cancelAnimationFrame(frameId)
        preloader.onload = null
        preloader.onerror = null
      }
    }

    return () => {
      active = false
      preloader.onload = null
      preloader.onerror = null
    }
  }, [
    clearWaitTimer,
    companion.id,
    companion.mood,
    economyError,
    isAvatarFinalized,
    isEconomyLoading,
    isHydrated,
    isLoadingSessions,
    profile.avatarConfig,
    profile.displayName,
    profile.id,
    profileError,
    sessions,
    sessionsError,
    skipSilently,
  ])

  // Once the overlay has committed to the DOM, reveal the app underneath and start the timer.
  useEffect(() => {
    if (!isVisible) return

    clearPendingAttribute()
    autoHideTimerRef.current = window.setTimeout(() => {
      setIsVisible(false)
    }, SPLASH_DURATION_MS)

    return () => {
      clearAutoHideTimer()
    }
  }, [clearAutoHideTimer, isVisible])

  if (splashData === null) {
    return null
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="welcome-splash"
          role="button"
          tabIndex={0}
          aria-label="Welcome splash screen. Tap, click, or press Escape to skip."
          onClick={dismiss}
          onKeyDown={handleKeyDown}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: SPLASH_FADE_MS / 1000, ease: "easeOut" }}
          className="dark fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center bg-background px-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <div className="flex flex-col items-center gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative flex items-center justify-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-60 rounded-full bg-primary/25 blur-3xl sm:size-72"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-40 rounded-full bg-primary/20 blur-2xl sm:size-44"
              />

              {splashData.kind === "avatar" ? (
                <PersonalAvatar
                  presetId={splashData.presetId}
                  mood={splashData.mood}
                  name={splashData.displayName || "Learner"}
                  size={144}
                  className="relative z-10 border-primary/30 bg-card shadow-lg shadow-primary/20"
                />
              ) : (
                <span className="relative z-10 flex size-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                  <GraduationCap className="size-10" />
                </span>
              )}
            </motion.div>

            {splashData.kind === "avatar" && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                className="max-w-xs text-center font-heading text-xl font-semibold tracking-tight text-foreground sm:max-w-md sm:text-2xl"
              >
                {splashData.displayName
                  ? `Welcome back, ${splashData.displayName}`
                  : "Welcome back"}
              </motion.p>
            )}

            <div
              aria-hidden="true"
              className="h-1 w-44 overflow-hidden rounded-full bg-primary/20 sm:w-52"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: SPLASH_DURATION_MS / 1000,
                  ease: "easeInOut",
                }}
                className="h-full w-full origin-left rounded-full bg-primary"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
