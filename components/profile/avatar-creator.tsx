"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Loader2, Lock, Sparkles } from "lucide-react"
import { cn } from "cn"
import type { AvatarPresetId, CompanionMood } from "@/lib/types"
import {
  AVATAR_PRESET_IDS,
  COMPANION_MOODS,
  validateDisplayName,
  validateOptionalAvatarName,
} from "@/lib/avatar"
import { COMPANION_MOOD_COPY } from "@/lib/companion"
import { PersonalAvatar } from "@/components/companion/personal-avatar"
import { useProfile } from "@/components/profile/profile-provider"
import { DataErrorCard } from "@/components/shared/data-error-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * Clean avatar picker (without gender or preset names) with optional custom avatar name and one-time lock.
 */
export function AvatarCreator() {
  const {
    profile,
    isAvatarFinalized,
    isHydrated,
    isLoading,
    loadError,
    retryLoadProfile,
    finalizeProfileAvatar,
  } = useProfile()

  const [displayNameDraft, setDisplayNameDraft] = useState<string | null>(null)
  const [avatarName, setAvatarName] = useState("")
  const [nameError, setNameError] = useState<string | null>(null)
  const [avatarNameError, setAvatarNameError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedPresetId, setSelectedPresetId] =
    useState<AvatarPresetId>("boy-hoodie")
  const [previewMood, setPreviewMood] = useState<CompanionMood>("focused")
  const [confirmOpen, setConfirmOpen] = useState(false)

  const displayName = displayNameDraft ?? profile.displayName

  if (!isHydrated || isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-2xl lg:col-span-5" />
        <Skeleton className="h-96 rounded-2xl lg:col-span-7" />
      </div>
    )
  }

  if (loadError !== null) {
    return (
      <DataErrorCard
        title="Could not load your profile"
        description={loadError}
        onRetry={retryLoadProfile}
      />
    )
  }

  if (isAvatarFinalized && profile.avatarConfig) {
    const finalizedAvatarName =
      profile.avatarConfig.avatarName || profile.displayName

    return (
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-5">
          <CardTitle className="text-lg font-semibold">
            {finalizedAvatarName}
          </CardTitle>
          <CardDescription>
            {profile.displayName} · {profile.email}
          </CardDescription>
          <CardAction>
            <Badge variant="secondary" className="gap-1.5">
              <Lock className="size-3" />
              <span>Finalized avatar</span>
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-6 pt-1">
          <div className="flex flex-col items-center gap-5 rounded-2xl bg-muted/50 p-6 sm:flex-row">
            <PersonalAvatar
              presetId={profile.avatarConfig.presetId}
              mood={previewMood}
              name={finalizedAvatarName}
              size={136}
            />

            <div className="space-y-3 text-center sm:text-left">
              <div className="space-y-1">
                <p className="font-heading text-base font-semibold text-foreground">
                  Your permanent avatar
                </p>
                <p className="max-w-lg text-sm text-muted-foreground">
                  Your avatar is locked in and represents you consistently
                  across the Overview and Top Bar.
                </p>
              </div>

              <Button
                nativeButton={false}
                variant="outline"
                className="min-h-11 rounded-xl px-4"
                render={<Link href="/" />}
              >
                <span>See on Overview</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Preview expressions
            </p>
            <div className="flex flex-wrap gap-2">
              {COMPANION_MOODS.map((moodOption) => (
                <button
                  key={moodOption}
                  type="button"
                  onClick={() => setPreviewMood(moodOption)}
                  className={cn(
                    "min-h-11 rounded-xl border px-3.5 text-xs font-medium transition-colors",
                    previewMood === moodOption
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {COMPANION_MOOD_COPY[moodOption].label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const resolvedPreviewName =
    avatarName.trim() || displayName.trim() || "Your Avatar"

  function validateBothNames(): boolean {
    const usernameErr = validateDisplayName(displayName)
    const customAvatarErr = validateOptionalAvatarName(avatarName)
    setNameError(usernameErr)
    setAvatarNameError(customAvatarErr)
    return usernameErr === null && customAvatarErr === null
  }

  function handleRequestFinalize() {
    setSaveError(null)
    if (!validateBothNames()) return
    setConfirmOpen(true)
  }

  async function handleConfirmFinalize() {
    if (!validateBothNames()) {
      setConfirmOpen(false)
      return
    }

    setIsSaving(true)
    setSaveError(null)
    const error = await finalizeProfileAvatar(
      displayName,
      selectedPresetId,
      avatarName
    )
    setIsSaving(false)

    if (error !== null) {
      setSaveError(error)
      return
    }

    setDisplayNameDraft(null)
    setConfirmOpen(false)
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-5">
        <CardHeader className="pb-5">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </span>
            <span>Selected Avatar</span>
          </CardTitle>
          <CardDescription>
            Preview before locking in permanently
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pt-1">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-muted/50 p-6 text-center">
            <PersonalAvatar
              presetId={selectedPresetId}
              mood={previewMood}
              name={resolvedPreviewName}
              size={148}
            />
            <div className="space-y-0.5">
              <p className="font-heading text-base font-semibold text-foreground">
                {resolvedPreviewName}
              </p>
              <p className="text-xs text-muted-foreground">
                {COMPANION_MOOD_COPY[previewMood].label}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-muted-foreground">
              Preview mood states
            </span>
            <div className="grid grid-cols-2 gap-2">
              {COMPANION_MOODS.map((moodOption) => (
                <button
                  key={moodOption}
                  type="button"
                  onClick={() => setPreviewMood(moodOption)}
                  className={cn(
                    "min-h-11 rounded-xl border px-2 text-xs font-medium transition-colors",
                    previewMood === moodOption
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {COMPANION_MOOD_COPY[moodOption].label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-streak/30 bg-streak/10 p-3.5 text-xs leading-relaxed text-foreground">
            <span className="font-semibold">One-time choice:</span> Once you
            confirm your avatar, it becomes permanent and stays the same across
            your account.
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-7">
        <CardHeader className="pb-5">
          <CardTitle className="text-base font-semibold">
            Create Your Profile
          </CardTitle>
          <CardDescription>
            Choose your avatar and name it or keep your username
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-1">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-display-name"
                className="block text-sm font-medium text-foreground"
              >
                Username
              </label>
              <Input
                id="profile-display-name"
                value={displayName}
                onChange={(e) => {
                  setDisplayNameDraft(e.target.value)
                  if (nameError) setNameError(null)
                }}
                placeholder="Enter your username"
                aria-invalid={Boolean(nameError)}
                className="h-11 rounded-xl"
              />
              {nameError && (
                <p className="text-xs text-destructive">{nameError}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-avatar-name"
                className="block text-sm font-medium text-foreground"
              >
                Avatar name{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <Input
                id="profile-avatar-name"
                value={avatarName}
                onChange={(e) => {
                  setAvatarName(e.target.value)
                  if (avatarNameError) setAvatarNameError(null)
                }}
                placeholder="Same as username"
                aria-invalid={Boolean(avatarNameError)}
                className="h-11 rounded-xl"
              />
              {avatarNameError ? (
                <p className="text-xs text-destructive">{avatarNameError}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Leave blank to use your username.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-foreground">
              Choose your avatar
            </span>

            <div
              role="radiogroup"
              aria-label="Avatar choices"
              className="grid grid-cols-2 gap-4"
            >
              {AVATAR_PRESET_IDS.map((presetId, index) => {
                const selected = selectedPresetId === presetId

                return (
                  <button
                    key={presetId}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`Avatar option ${index + 1}`}
                    onClick={() => setSelectedPresetId(presetId)}
                    className={cn(
                      "relative flex min-h-32 items-center justify-center rounded-2xl border p-4 transition-all duration-150",
                      selected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/25"
                        : "border-border bg-card hover:bg-muted/50"
                    )}
                  >
                    <PersonalAvatar
                      presetId={presetId}
                      mood="focused"
                      name={`Avatar option ${index + 1}`}
                      size={104}
                      animated={false}
                    />

                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
                      >
                        <Check className="size-3.5" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex justify-end border-t border-border/70 pt-5">
            <Button
              type="button"
              onClick={handleRequestFinalize}
              className="min-h-11 gap-2 rounded-xl px-5"
            >
              <Lock className="size-4" />
              <span>Finalize &amp; Lock Avatar</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (isSaving) return
          setConfirmOpen(open)
          if (!open) setSaveError(null)
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Lock in your permanent avatar?</DialogTitle>
            <DialogDescription>
              Once saved,{" "}
              <span className="font-medium text-foreground">
                {resolvedPreviewName}
              </span>{" "}
              is final and stays the same across your profile and overview.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-2">
            <PersonalAvatar
              presetId={selectedPresetId}
              mood="focused"
              name={resolvedPreviewName}
              size={112}
            />
          </div>

          {saveError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {saveError}
            </p>
          )}

          <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => setConfirmOpen(false)}
              className="min-h-11 rounded-xl px-4"
            >
              Go back
            </Button>
            <Button
              type="button"
              disabled={isSaving}
              onClick={handleConfirmFinalize}
              className="min-h-11 gap-2 rounded-xl px-4"
            >
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              <span>{isSaving ? "Saving..." : "Confirm & Lock"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
