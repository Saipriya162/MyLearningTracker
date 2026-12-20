"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "cn"
import type { AvatarPresetId, CompanionMood } from "@/lib/types"
import { getAvatarImagePath } from "@/lib/avatar"

interface PersonalAvatarProps {
  presetId: AvatarPresetId
  mood?: CompanionMood
  name?: string
  size?: number
  animated?: boolean
  className?: string
}

const MOOD_MOTION_CONFIG: Record<
  CompanionMood,
  { y: number[]; duration: number }
> = {
  focused: { y: [0, -3, 0], duration: 3 },
  sleepy: { y: [0, -1.5, 0], duration: 3.8 },
  uninterested: { y: [0, -2, 0], duration: 3.8 },
  needs_rest: { y: [0, -1.5, 0], duration: 3.8 },
}

/**
 * Displays the user's chosen chibi avatar portrait with subtle reduced-motion-safe animation.
 */
export function PersonalAvatar({
  presetId,
  mood = "focused",
  name = "Learner",
  size = 88,
  animated = true,
  className,
}: PersonalAvatarProps) {
  const shouldReduceMotion = useReducedMotion()
  const enableMotion = animated && !shouldReduceMotion
  const motionConfig = MOOD_MOTION_CONFIG[mood]

  const floatAnimation = enableMotion ? { y: motionConfig.y } : undefined

  const floatTransition = !enableMotion
    ? { duration: 0 }
    : {
        duration: motionConfig.duration,
        repeat: Infinity,
        ease: "easeInOut" as const,
      }

  const imageSrc = getAvatarImagePath(presetId, mood)

  return (
    <motion.div
      animate={floatAnimation}
      transition={floatTransition}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted/40 shadow-xs",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={imageSrc}
        alt={`${name}'s avatar (${mood})`}
        width={size}
        height={size}
        className="size-full object-cover"
      />
    </motion.div>
  )
}
