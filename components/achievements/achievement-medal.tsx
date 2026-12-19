"use client"

import {
  Award,
  CalendarCheck2,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { cn } from "cn"
import type { AchievementCategory } from "@/lib/types"

interface AchievementMedalProps {
  iconName: string
  category: AchievementCategory
  tier?: string
  unlocked: boolean
  size?: number
}

const MEDAL_ICONS: Record<string, LucideIcon> = {
  Sparkles,
  Flame,
  CalendarCheck2,
  Target,
  Trophy,
  Zap,
}

const CATEGORY_TONES: Record<
  AchievementCategory,
  { fill: string; border: string; ribbon: string }
> = {
  consistency: {
    fill: "color-mix(in oklch, var(--streak) 18%, var(--card))",
    border: "var(--streak)",
    ribbon: "var(--streak)",
  },
  focus: {
    fill: "color-mix(in oklch, var(--primary) 16%, var(--card))",
    border: "var(--primary)",
    ribbon: "var(--primary)",
  },
  milestones: {
    fill: "color-mix(in oklch, var(--success) 18%, var(--card))",
    border: "var(--success)",
    ribbon: "var(--success)",
  },
  companion: {
    fill: "color-mix(in oklch, var(--primary) 16%, var(--card))",
    border: "var(--primary)",
    ribbon: "var(--accent)",
  },
}

/**
 * LeetCode-inspired hexagonal medal emblem rendered with theme CSS variables.
 */
export function AchievementMedal({
  iconName,
  category,
  tier,
  unlocked,
  size = 88,
}: AchievementMedalProps) {
  const Icon = MEDAL_ICONS[iconName] ?? Award
  const tone = CATEGORY_TONES[category]

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        {/* Outer hexagonal shield */}
        <path
          d="M50 6L87 26V60C87 77 69 89 50 95C31 89 13 77 13 60V26L50 6Z"
          fill={unlocked ? tone.fill : "var(--muted)"}
          stroke={unlocked ? tone.border : "var(--border)"}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Inner faceted ring */}
        <path
          d="M50 14L79 30V58C79 71 65 81 50 86C35 81 21 71 21 58V30L50 14Z"
          fill={unlocked ? "var(--card)" : "transparent"}
          stroke={
            unlocked
              ? "color-mix(in oklch, var(--foreground) 12%, transparent)"
              : "var(--border)"
          }
          strokeWidth="1.5"
          strokeDasharray={unlocked ? undefined : "3 3"}
          strokeLinejoin="round"
        />

        {/* Top celebration stars on unlocked medals */}
        {unlocked && (
          <g fill={tone.ribbon}>
            <circle cx="50" cy="21" r="2.2" />
            <circle cx="38" cy="25" r="1.5" opacity="0.7" />
            <circle cx="62" cy="25" r="1.5" opacity="0.7" />
          </g>
        )}

        {/* Bottom tier banner */}
        {tier && (
          <g>
            <rect
              x="24"
              y="68"
              width="52"
              height="16"
              rx="8"
              fill={unlocked ? tone.ribbon : "var(--muted-foreground)"}
              opacity={unlocked ? 0.95 : 0.25}
            />
          </g>
        )}
      </svg>

      {/* Center icon */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-2.5",
          unlocked ? "text-foreground" : "text-muted-foreground opacity-60"
        )}
      >
        <Icon className="size-7" />
      </div>

      {/* Tier label inside bottom ribbon */}
      {tier && (
        <span
          className={cn(
            "pointer-events-none absolute bottom-[16%] text-[10px] leading-none font-semibold tracking-tight",
            unlocked
              ? category === "consistency"
                ? "text-streak-foreground"
                : "text-primary-foreground"
              : "text-muted-foreground"
          )}
        >
          {tier}
        </span>
      )}

      {/* Subtle lock corner indicator when locked */}
      {!unlocked && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 bottom-0.5 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs"
        >
          <Lock className="size-3" />
        </span>
      )}
    </div>
  )
}
