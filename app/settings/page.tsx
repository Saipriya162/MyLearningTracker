import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentAuthClaims } from "@/lib/supabase/auth"
import SettingsLoading from "@/app/settings/loading"
import { SettingsWorkspace } from "@/components/settings/settings-workspace"

async function SettingsAuthGate() {
  const claims = await getCurrentAuthClaims()
  if (!claims) {
    redirect("/login?next=/settings")
  }

  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Customize your color theme and Focus Timer preferences.
        </p>
      </section>

      <SettingsWorkspace />
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsLoading />}>
      <SettingsAuthGate />
    </Suspense>
  )
}
