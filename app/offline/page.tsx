import type { Metadata } from "next"
import { GraduationCap, WifiOff } from "lucide-react"
import { OfflineRetryButton } from "@/components/pwa/offline-retry-button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Offline · My Learning Tracker",
}

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
            <GraduationCap className="size-6" />
          </span>
          <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
            My Learning Tracker
          </p>
        </div>

        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <WifiOff className="size-6" />
            </span>

            <div className="space-y-1.5">
              <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                You&apos;re offline
              </h1>
              <p className="max-w-sm text-sm text-muted-foreground">
                The app shell is ready, but live study data needs an internet
                connection. Reconnect and try again.
              </p>
            </div>

            <OfflineRetryButton />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
