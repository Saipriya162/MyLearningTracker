"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface GoalsErrorProps {
  reset: () => void
}

export default function GoalsError({ reset }: GoalsErrorProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Goals &amp; Milestones
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Set learning goals with target dates and milestones, or fund future rewards with your companion coins.
        </p>
      </section>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </span>
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Something went wrong loading your goals
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              We hit an unexpected problem connecting to your learning goals. Please try again.
            </p>
          </div>
          <Button
            type="button"
            onClick={reset}
            className="min-h-11 gap-2 rounded-xl px-4"
          >
            <RefreshCw className="size-4" />
            <span>Try again</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
