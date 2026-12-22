"use client"

import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function OfflineRetryButton() {
  return (
    <Button
      type="button"
      onClick={() => window.location.reload()}
      className="min-h-11 gap-2 rounded-xl px-5"
    >
      <RefreshCw className="size-4" />
      <span>Try again</span>
    </Button>
  )
}
