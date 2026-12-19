import { SettingsWorkspace } from "@/components/settings/settings-workspace"

export default function SettingsPage() {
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
