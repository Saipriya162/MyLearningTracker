"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "cn"
import type { CompanionMood } from "@/lib/types"

interface LumiAvatarProps {
  mood: CompanionMood
  name?: string
  size?: number
  className?: string
}

/**
 * Legacy owl SVG kept compatible with the 4-mood CompanionMood union.
 */
export function LumiAvatar({
  mood,
  name = "Lumi",
  size = 88,
  className,
}: LumiAvatarProps) {
  const shouldReduceMotion = useReducedMotion()

  const floatAnimation = shouldReduceMotion
    ? undefined
    : mood === "focused"
      ? { y: [0, -3.5, 0] }
      : { y: [0, -1.5, 0] }

  const floatTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        duration: mood === "focused" ? 2.8 : 3.6,
        repeat: Infinity,
        ease: "easeInOut" as const,
      }

  const isDroopedWings = mood === "uninterested" || mood === "needs_rest"

  return (
    <motion.div
      animate={floatAnimation}
      transition={floatTransition}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        role="img"
        aria-label={`${name} looking ${mood}`}
      >
        <ellipse
          cx="60"
          cy="108"
          rx="30"
          ry="5"
          fill="var(--foreground)"
          opacity="0.08"
        />

        {mood === "sleepy" && (
          <g
            fill="var(--muted-foreground)"
            fontSize="11"
            fontWeight="700"
            fontFamily="var(--font-sans)"
          >
            <text x="89" y="30">
              z
            </text>
            <text x="98" y="21" fontSize="13">
              Z
            </text>
          </g>
        )}

        <path d="M32 34L25 17L44 26Z" fill="var(--primary)" />
        <path d="M88 34L95 17L76 26Z" fill="var(--primary)" />

        {isDroopedWings ? (
          <>
            <path
              d="M26 58C18 68 18 85 26 91C31 94 35 83 34 68Z"
              fill="color-mix(in oklch, var(--primary) 78%, var(--foreground))"
            />
            <path
              d="M94 58C102 68 102 85 94 91C89 94 85 83 86 68Z"
              fill="color-mix(in oklch, var(--primary) 78%, var(--foreground))"
            />
          </>
        ) : (
          <>
            <path
              d="M26 56C17 65 18 81 27 86C32 89 35 77 34 64Z"
              fill="color-mix(in oklch, var(--primary) 82%, var(--foreground))"
            />
            <path
              d="M94 56C103 65 102 81 93 86C88 89 85 77 86 64Z"
              fill="color-mix(in oklch, var(--primary) 82%, var(--foreground))"
            />
          </>
        )}

        <rect
          x="26"
          y="24"
          width="68"
          height="76"
          rx="34"
          fill="var(--primary)"
        />
        <ellipse
          cx="60"
          cy="76"
          rx="22"
          ry="19"
          fill="color-mix(in oklch, var(--card) 92%, var(--primary))"
        />
        <path
          d="M33 63C44 68 76 68 87 63C88 68 85 72 79 73H41C35 72 32 68 33 63Z"
          fill="var(--accent)"
        />
        <rect
          x="67"
          y="67"
          width="9"
          height="14"
          rx="4"
          fill="color-mix(in oklch, var(--accent) 85%, var(--foreground))"
        />

        <circle cx="46" cy="46" r="14" fill="var(--card)" />
        <circle cx="74" cy="46" r="14" fill="var(--card)" />

        {mood === "sleepy" && (
          <g
            stroke="var(--foreground)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M39 46C41 50 51 50 53 46" />
            <path d="M67 46C69 50 79 50 81 46" />
          </g>
        )}

        {mood === "focused" && (
          <g>
            <circle cx="46" cy="46" r="5.5" fill="var(--foreground)" />
            <circle cx="74" cy="46" r="5.5" fill="var(--foreground)" />
            <circle cx="48.5" cy="43.5" r="2" fill="var(--card)" />
            <circle cx="76.5" cy="43.5" r="2" fill="var(--card)" />
          </g>
        )}

        {mood === "uninterested" && (
          <g>
            <circle cx="46" cy="48" r="5" fill="var(--foreground)" />
            <circle cx="74" cy="48" r="5" fill="var(--foreground)" />
            <circle cx="48" cy="46" r="1.7" fill="var(--card)" />
            <circle cx="76" cy="46" r="1.7" fill="var(--card)" />
            <path
              d="M38 38L51 35"
              stroke="var(--foreground)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M82 38L69 35"
              stroke="var(--foreground)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === "needs_rest" && (
          <g>
            <path
              d="M39 46H53"
              stroke="var(--foreground)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M67 46H81"
              stroke="var(--foreground)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <rect
              x="51"
              y="28"
              width="18"
              height="7"
              rx="3"
              fill="var(--card)"
              opacity="0.9"
            />
          </g>
        )}

        <path d="M55 52H65L60 59Z" fill="var(--streak)" />

        <g stroke="var(--streak)" strokeWidth="3" strokeLinecap="round">
          <path d="M46 100V105" />
          <path d="M42 105H50" />
          <path d="M74 100V105" />
          <path d="M70 105H78" />
        </g>
      </svg>
    </motion.div>
  )
}
