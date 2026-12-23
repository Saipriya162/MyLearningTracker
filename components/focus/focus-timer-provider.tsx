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
  FocusSession,
  FocusSessionType,
  FocusTimerSettings,
  FocusTimerStatus,
  Topic,
} from "@/lib/types"
import {
  loadFocusTimerDataAction,
  logFocusSessionAction,
} from "@/app/focus/actions"
import { useEconomy } from "@/components/companion/economy-provider"
import { useProfile } from "@/components/profile/profile-provider"
import { playCompletionChime } from "@/lib/focus-sound"
import {
  TIMER_MODE_META,
  formatCountdown,
  getNextTimerMode,
} from "@/lib/focus-timer"

const DEFAULT_DOCUMENT_TITLE = "My Learning Tracker"

interface FocusTimerContextValue {
  mode: FocusSessionType
  status: FocusTimerStatus
  remainingSeconds: number
  totalSecondsForMode: number
  settings: FocusTimerSettings
  selectedTopicId: string | null
  completedFocusCount: number
  sessions: FocusSession[]
  topics: Topic[]
  isLoadingSessions: boolean
  sessionsError: string | null
  saveError: string | null
  lastCompletedMessage: string | null
  start: () => void
  pause: () => void
  reset: () => void
  selectMode: (nextMode: FocusSessionType) => void
  setSelectedTopicId: (topicId: string | null) => void
  updateSettings: (nextSettings: FocusTimerSettings) => void
  retryLoadSessions: () => void
  dismissCompletedMessage: () => void
  dismissSaveError: () => void
}

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null)

interface FocusTimerProviderProps {
  initialSessions: FocusSession[]
  topics: Topic[]
  children: React.ReactNode
}

/**
 * Provides timestamp-accurate focus timer state, document title updates, and session logging.
 */
export function FocusTimerProvider({
  initialSessions,
  topics: initialTopics,
  children,
}: FocusTimerProviderProps) {
  const { awardFocusSession } = useEconomy()
  const { timerSettings: settings, saveTimerSettings } = useProfile()
  const [mode, setMode] = useState<FocusSessionType>("focus")
  const [status, setStatus] = useState<FocusTimerStatus>("idle")
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    settings.durations.focus * 60
  )
  const [topics, setTopics] = useState<Topic[]>(initialTopics)
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    initialTopics[0]?.id ?? null
  )
  const [completedFocusCount, setCompletedFocusCount] = useState<number>(0)
  const [sessions, setSessions] = useState<FocusSession[]>(initialSessions)
  const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(
    initialSessions.length === 0
  )
  const [sessionsError, setSessionsError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [lastCompletedMessage, setLastCompletedMessage] = useState<
    string | null
  >(null)

  const endTimeMsRef = useRef<number | null>(null)
  const startedAtMsRef = useRef<number | null>(null)
  const completingRef = useRef<boolean>(false)

  const modeRef = useRef(mode)
  const settingsRef = useRef(settings)
  const selectedTopicIdRef = useRef(selectedTopicId)
  const completedFocusCountRef = useRef(completedFocusCount)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  useEffect(() => {
    selectedTopicIdRef.current = selectedTopicId
  }, [selectedTopicId])

  useEffect(() => {
    completedFocusCountRef.current = completedFocusCount
  }, [completedFocusCount])

  useEffect(() => {
    let active = true

    loadFocusTimerDataAction()
      .then((result) => {
        if (!active) return
        setSessions(result.sessions)
        setTopics(result.topics)
        setSessionsError(result.error)
      })
      .catch(() => {
        if (!active) return
        setSessionsError(
          "Could not load your focus sessions right now. Please try again."
        )
      })
      .finally(() => {
        if (!active) return
        setIsLoadingSessions(false)
      })

    return () => {
      active = false
    }
  }, [])

  const retryLoadSessions = useCallback(() => {
    setIsLoadingSessions(true)
    setSessionsError(null)

    loadFocusTimerDataAction()
      .then((result) => {
        setSessions(result.sessions)
        setTopics(result.topics)
        setSessionsError(result.error)
      })
      .catch(() => {
        setSessionsError(
          "Could not load your focus sessions right now. Please try again."
        )
      })
      .finally(() => {
        setIsLoadingSessions(false)
      })
  }, [])

  const completeCurrentSession = useCallback(() => {
    if (completingRef.current) return
    completingRef.current = true
    endTimeMsRef.current = null

    const activeMode = modeRef.current
    const activeSettings = settingsRef.current
    const plannedMinutes = activeSettings.durations[activeMode]
    const nowMs = Date.now()
    const startedAtIso = new Date(
      startedAtMsRef.current ?? nowMs - plannedMinutes * 60 * 1000
    ).toISOString()
    const topicId = activeMode === "focus" ? selectedTopicIdRef.current : null
    startedAtMsRef.current = null

    if (activeSettings.soundEnabled) {
      playCompletionChime()
    }

    const nextFocusCount =
      activeMode === "focus"
        ? completedFocusCountRef.current + 1
        : completedFocusCountRef.current

    if (activeMode === "focus") {
      setCompletedFocusCount(nextFocusCount)
    }

    const nextMode = activeSettings.autoSwitch
      ? getNextTimerMode(activeMode, nextFocusCount)
      : activeMode

    const completedLabel = TIMER_MODE_META[activeMode].label
    const nextLabel = TIMER_MODE_META[nextMode].label

    setSaveError(null)
    setStatus("idle")
    setMode(nextMode)
    setRemainingSeconds(activeSettings.durations[nextMode] * 60)

    logFocusSessionAction({
      topicId,
      startedAt: startedAtIso,
      minutes: plannedMinutes,
      type: activeMode,
    })
      .then((result) => {
        if (result.error || !result.data) {
          setSaveError(
            result.error ?? "Could not save this focus session. Please try again."
          )
          return
        }

        const savedSession = result.data
        setSessions((prev) => [...prev, savedSession])

        const reward =
          activeMode === "focus" ? awardFocusSession(plannedMinutes) : null
        const rewardSuffix = reward
          ? `, +${reward.coins} coins, +${reward.xp} XP`
          : ""

        setLastCompletedMessage(
          activeSettings.autoSwitch
            ? `${completedLabel} logged (${plannedMinutes}m${rewardSuffix}). Ready for ${nextLabel}.`
            : `${completedLabel} logged (${plannedMinutes}m${rewardSuffix}).`
        )
      })
      .catch(() => {
        setSaveError(
          "Could not save this focus session. Please check your connection and try again."
        )
      })
  }, [awardFocusSession])

  // Background-safe countdown driven by target wall-clock timestamp.
  useEffect(() => {
    if (status !== "running") return

    function syncRemaining() {
      if (endTimeMsRef.current === null) return
      const msRemaining = endTimeMsRef.current - Date.now()
      if (msRemaining <= 0) {
        completeCurrentSession()
      } else {
        setRemainingSeconds(Math.ceil(msRemaining / 1000))
      }
    }

    syncRemaining()
    const intervalId = window.setInterval(syncRemaining, 250)
    document.addEventListener("visibilitychange", syncRemaining)
    window.addEventListener("focus", syncRemaining)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener("visibilitychange", syncRemaining)
      window.removeEventListener("focus", syncRemaining)
    }
  }, [status, completeCurrentSession])

  // Show countdown in browser tab title while active or paused.
  useEffect(() => {
    if (status === "idle") {
      document.title = DEFAULT_DOCUMENT_TITLE
      return
    }

    const formatted = formatCountdown(remainingSeconds)
    const label = TIMER_MODE_META[mode].label
    const suffix = status === "paused" ? " (Paused)" : ""
    document.title = `${formatted} · ${label}${suffix} — ${DEFAULT_DOCUMENT_TITLE}`
  }, [status, remainingSeconds, mode])

  useEffect(() => {
    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [])

  const start = useCallback(() => {
    completingRef.current = false
    const secondsToRun =
      status === "idle" ? settings.durations[mode] * 60 : remainingSeconds
    if (status === "idle") {
      startedAtMsRef.current = Date.now()
      setRemainingSeconds(secondsToRun)
    }
    endTimeMsRef.current = Date.now() + secondsToRun * 1000
    setLastCompletedMessage(null)
    setStatus("running")
  }, [status, remainingSeconds, settings.durations, mode])

  const pause = useCallback(() => {
    const exactRemaining =
      endTimeMsRef.current !== null
        ? Math.max(0, Math.ceil((endTimeMsRef.current - Date.now()) / 1000))
        : remainingSeconds
    endTimeMsRef.current = null
    setRemainingSeconds(exactRemaining)
    setStatus("paused")
  }, [remainingSeconds])

  const reset = useCallback(() => {
    endTimeMsRef.current = null
    startedAtMsRef.current = null
    completingRef.current = false
    setStatus("idle")
    setRemainingSeconds(settings.durations[mode] * 60)
    setLastCompletedMessage(null)
  }, [settings.durations, mode])

  const selectMode = useCallback(
    (nextMode: FocusSessionType) => {
      endTimeMsRef.current = null
      startedAtMsRef.current = null
      completingRef.current = false
      setStatus("idle")
      setMode(nextMode)
      setRemainingSeconds(settings.durations[nextMode] * 60)
      setLastCompletedMessage(null)
    },
    [settings.durations]
  )

  const updateSettings = useCallback(
    (nextSettings: FocusTimerSettings) => {
      if (status === "idle") {
        setRemainingSeconds(nextSettings.durations[mode] * 60)
      }
      void saveTimerSettings(nextSettings)
    },
    [status, mode, saveTimerSettings]
  )

  const dismissCompletedMessage = useCallback(() => {
    setLastCompletedMessage(null)
  }, [])

  const dismissSaveError = useCallback(() => {
    setSaveError(null)
  }, [])

  const totalSecondsForMode = settings.durations[mode] * 60
  const displayedRemainingSeconds =
    status === "idle" ? totalSecondsForMode : remainingSeconds

  return (
    <FocusTimerContext.Provider
      value={{
        mode,
        status,
        remainingSeconds: displayedRemainingSeconds,
        totalSecondsForMode,
        settings,
        selectedTopicId,
        completedFocusCount,
        sessions,
        topics,
        isLoadingSessions,
        sessionsError,
        saveError,
        lastCompletedMessage,
        start,
        pause,
        reset,
        selectMode,
        setSelectedTopicId,
        updateSettings,
        retryLoadSessions,
        dismissCompletedMessage,
        dismissSaveError,
      }}
    >
      {children}
    </FocusTimerContext.Provider>
  )
}

export function useFocusTimer(): FocusTimerContextValue {
  const context = useContext(FocusTimerContext)
  if (!context) {
    throw new Error("useFocusTimer must be used inside FocusTimerProvider")
  }
  return context
}
