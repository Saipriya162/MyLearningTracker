"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface DataErrorCardProps {
  title?: string
  description: string
  onRetry?: () => void
  compact?: boolean
}

/**
 * Reusable error state card with a retry button that calls `onRetry` or refreshes the route.
 */
export function DataErrorCard({
  title = "Something went wrong",
  description,
  onRetry,
  compact = false,
}: DataErrorCardProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleRetry() {
    if (onRetry) {
      onRetry()
      return
    }
    startTransition(() => {
      router.refresh()
    })
  }

  if (compact) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-6 text-center"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-5" />
        </span>
        <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
        <Button
          type="button"
          variant="outline"
          onClick={handleRetry}
          disabled={isPending}
          className="min-h-11 gap-2 rounded-xl px-4"
        >
          <RefreshCw className={`size-4 ${isPending ? "animate-spin" : ""}`} />
          <span>{isPending ? "Retrying..." : "Try again"}</span>
        </Button>
      </div>
    )
  }

  return (
    <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
      <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            {title}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {description}
          </p>
        </div>
        <Button
          type="button"
          onClick={handleRetry}
          disabled={isPending}
          className="min-h-11 gap-2 rounded-xl px-4"
        >
          <RefreshCw className={`size-4 ${isPending ? "animate-spin" : ""}`} />
          <span>{isPending ? "Retrying..." : "Try again"}</span>
        </Button>
      </CardContent>
    </Card>
  )
}
