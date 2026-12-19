"use client"

import { motion } from "motion/react"
import { cn } from "cn"

interface ProgressRingProps {
  value: number
  max: number
  size?: number
  strokeWidth?: number
  label: string
  sublabel?: string
  indicatorClassName?: string
  trackClassName?: string
  className?: string
}

/**
 * Reusable animated SVG progress ring styled with theme CSS variables.
 */
export function ProgressRing({
  value,
  max,
  size = 136,
  strokeWidth = 12,
  label,
  sublabel,
  indicatorClassName = "stroke-primary",
  trackClassName = "stroke-muted",
  className,
}: ProgressRingProps) {
  const safeMax = max > 0 ? max : 1
  const clampedValue = Math.max(0, Math.min(value, safeMax))
  const ratio = clampedValue / safeMax
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const targetOffset = circumference * (1 - ratio)

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className
      )}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clampedValue)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={indicatorClassName}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          {label}
        </span>
        {sublabel && (
          <span className="text-xs text-muted-foreground">{sublabel}</span>
        )}
      </div>
    </div>
  )
}
