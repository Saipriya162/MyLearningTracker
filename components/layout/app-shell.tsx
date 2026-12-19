"use client"

import * as React from "react"
import { Suspense, useState } from "react"
import type { FocusSession, Topic } from "@/lib/types"
import { FocusTimerProvider } from "@/components/focus/focus-timer-provider"
import { FloatingFocusWidget } from "@/components/focus/floating-focus-widget"
import { ProfileProvider } from "@/components/profile/profile-provider"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { TopBar } from "@/components/layout/top-bar"
import { MobileBottomNav } from "@/components/layout/mobile-nav"

interface AppShellProps {
  children: React.ReactNode
  initialSessions: FocusSession[]
  topics: Topic[]
}

/**
 * Shared responsive application shell combining navigation, profile state, and focus timer.
 */
export function AppShell({
  children,
  initialSessions,
  topics,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <ProfileProvider>
      <FocusTimerProvider initialSessions={initialSessions} topics={topics}>
        <div className="flex min-h-screen bg-background text-foreground">
          <Suspense
            fallback={
              <div className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:block" />
            }
          >
            <SidebarNav
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((prev) => !prev)}
            />
          </Suspense>

          <div className="flex min-w-0 flex-1 flex-col">
            <Suspense
              fallback={
                <div className="h-16 shrink-0 border-b border-border bg-background" />
              }
            >
              <TopBar />
            </Suspense>
            <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
              <div className="mx-auto w-full max-w-6xl">{children}</div>
            </main>
          </div>

          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>

          <Suspense fallback={null}>
            <FloatingFocusWidget />
          </Suspense>
        </div>
      </FocusTimerProvider>
    </ProfileProvider>
  )
}
