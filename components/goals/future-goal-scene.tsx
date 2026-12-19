"use client"

import { useId } from "react"
import { motion, useReducedMotion } from "motion/react"

interface FutureGoalSceneProps {
  percent: number
  title: string
}

/**
 * Progressive SVG scene that fills and builds up in stages as coins are saved toward a goal.
 */
export function FutureGoalScene({ percent, title }: FutureGoalSceneProps) {
  const clipId = useId()
  const shouldReduceMotion = useReducedMotion()
  const clamped = Math.max(0, Math.min(100, percent))

  // Liquid fill height inside the 100px-tall goal jar / backdrop meter
  const fillHeight = Math.round((clamped / 100) * 86)
  const fillY = 108 - fillHeight

  const hasDesk = clamped >= 10
  const hasLamp = clamped >= 35
  const hasScreen = clamped >= 60
  const hasPlant = clamped >= 85
  const isComplete = clamped >= 100

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-muted/40">
      <svg
        viewBox="0 0 280 130"
        className="h-36 w-full"
        role="img"
        aria-label={`Visual progress scene for ${title}: ${clamped}% funded`}
      >
        {/* Subtle blueprint grid */}
        <g stroke="var(--border)" strokeWidth="0.8" opacity="0.55">
          <line x1="0" y1="32" x2="280" y2="32" />
          <line x1="0" y1="64" x2="280" y2="64" />
          <line x1="0" y1="96" x2="280" y2="96" />
          <line x1="70" y1="0" x2="70" y2="130" />
          <line x1="140" y1="0" x2="140" y2="130" />
          <line x1="210" y1="0" x2="210" y2="130" />
        </g>

        {/* Rising progress fill tint behind the scene */}
        <motion.rect
          x="0"
          width="280"
          initial={{ y: 130, height: 0 }}
          animate={{
            y: 130 - Math.round((clamped / 100) * 130),
            height: Math.round((clamped / 100) * 130),
          }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.6, ease: "easeOut" }
          }
          fill={
            isComplete
              ? "color-mix(in oklch, var(--success) 16%, transparent)"
              : "color-mix(in oklch, var(--primary) 13%, transparent)"
          }
        />

        {/* Blueprint / Desk outline always visible */}
        <rect
          x="44"
          y="92"
          width="156"
          height="10"
          rx="4"
          fill={hasDesk ? "var(--card)" : "none"}
          stroke="var(--border)"
          strokeWidth="1.5"
          strokeDasharray={hasDesk ? undefined : "4 3"}
        />
        <path
          d="M58 102V120M186 102V120"
          stroke={hasDesk ? "var(--muted-foreground)" : "var(--border)"}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={hasDesk ? undefined : "3 3"}
        />

        {/* Desk lamp (appears at 35%+) */}
        <g opacity={hasLamp ? 1 : 0.28}>
          <path
            d="M66 92V70L78 58"
            stroke="var(--foreground)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M74 56H88L84 65H72Z" fill="var(--streak)" />
          {hasLamp && (
            <ellipse
              cx="80"
              cy="75"
              rx="14"
              ry="10"
              fill="var(--streak)"
              opacity="0.18"
            />
          )}
        </g>

        {/* Center monitor / gear setup (builds at 60%+) */}
        <g opacity={hasScreen ? 1 : 0.25}>
          <rect
            x="104"
            y="50"
            width="58"
            height="36"
            rx="6"
            fill={hasScreen ? "var(--card)" : "none"}
            stroke={hasScreen ? "var(--primary)" : "var(--border)"}
            strokeWidth="2"
            strokeDasharray={hasScreen ? undefined : "4 3"}
          />
          <rect x="128" y="86" width="10" height="6" fill="var(--border)" />
          {hasScreen && (
            <>
              <rect
                x="111"
                y="57"
                width="28"
                height="5"
                rx="2.5"
                fill="var(--primary)"
                opacity="0.8"
              />
              <rect
                x="111"
                y="66"
                width="42"
                height="4"
                rx="2"
                fill="var(--muted)"
              />
              <rect
                x="111"
                y="74"
                width="32"
                height="4"
                rx="2"
                fill="var(--accent)"
                opacity="0.7"
              />
            </>
          )}
        </g>

        {/* Study plant / milestone accent (appears at 85%+) */}
        <g opacity={hasPlant ? 1 : 0.25}>
          <rect
            x="174"
            y="78"
            width="16"
            height="14"
            rx="3"
            fill={hasPlant ? "var(--success)" : "none"}
            stroke={hasPlant ? "var(--success)" : "var(--border)"}
            strokeWidth="1.5"
          />
          <path
            d="M182 78C176 70 175 64 182 62C189 64 188 70 182 78Z"
            fill={hasPlant ? "var(--success)" : "none"}
            stroke={hasPlant ? "var(--success)" : "var(--border)"}
            strokeWidth="1.5"
          />
        </g>

        {/* Right-side Coin Jar / Savings Meter that fills up */}
        <g>
          <rect
            x="222"
            y="22"
            width="36"
            height="86"
            rx="12"
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          <clipPath id={clipId}>
            <rect x="224" y="24" width="32" height="82" rx="10" />
          </clipPath>
          <motion.rect
            x="224"
            width="32"
            clipPath={`url(#${clipId})`}
            initial={{ y: 108, height: 0 }}
            animate={{ y: fillY, height: fillHeight }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.6, ease: "easeOut" }
            }
            fill={isComplete ? "var(--success)" : "var(--streak)"}
          />
          <rect
            x="230"
            y="16"
            width="20"
            height="6"
            rx="3"
            fill="var(--muted-foreground)"
            opacity="0.6"
          />
        </g>

        {/* Celebration stars when 100% funded */}
        {isComplete && (
          <g fill="var(--streak)">
            <circle cx="32" cy="30" r="3" />
            <circle cx="150" cy="24" r="3.5" fill="var(--success)" />
            <circle cx="204" cy="36" r="2.5" />
          </g>
        )}
      </svg>
    </div>
  )
}
