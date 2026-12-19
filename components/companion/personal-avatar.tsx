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

  const floatAnimation = !enableMotion
    ? undefined
    : mood === "focused"
      ? { y: [0, -3, 0] }
      : mood === "sleepy" || mood === "needs_rest"
        ? { y: [0, -1.5, 0] }
        : { y: [0, -2, 0] }

  const floatTransition = !enableMotion
    ? { duration: 0 }
    : {
        duration: mood === "focused" ? 3 : 3.8,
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
