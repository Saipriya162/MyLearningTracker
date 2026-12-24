"use client"

import * as React from "react"
import { Suspense, useState } from "react"
import { usePathname } from "next/navigation"
import type {
  CoinTransaction,
  Companion,
  FocusSession,
  FutureGoal,
  Topic,
} from "@/lib/types"
import { EconomyProvider } from "@/components/companion/economy-provider"
import { FocusTimerProvider } from "@/components/focus/focus-timer-provider"
import { FloatingFocusWidget } from "@/components/focus/floating-focus-widget"
import { ProfileProvider } from "@/components/profile/profile-provider"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { TopBar } from "@/components/layout/top-bar"
import { MobileBottomNav } from "@/components/layout/mobile-nav"
import { WelcomeSplash } from "@/components/layout/welcome-splash"

interface AppShellProps {
  children: React.ReactNode
  initialSessions?: FocusSession[]
  topics?: Topic[]
  initialCompanion?: Companion
  initialFutureGoals?: FutureGoal[]
  initialTransactions?: CoinTransaction[]
}

function isStandaloneRoute(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/offline" ||
    pathname.startsWith("/auth/")
  )
}

function AppShellInner({
  children,
  initialSessions = [],
  topics = [],
  initialCompanion,
  initialFutureGoals = [],
  initialTransactions = [],
}: AppShellProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  if (isStandaloneRoute(pathname)) {
    return <>{children}</>
  }

  return (
    <ProfileProvider>
      <EconomyProvider
        initialCompanion={initialCompanion}
        initialFutureGoals={initialFutureGoals}
        initialTransactions={initialTransactions}
      >
        <FocusTimerProvider initialSessions={initialSessions} topics={topics}>
          <WelcomeSplash />
          <div
            data-app-shell
            className="flex min-h-screen bg-background text-foreground"
          >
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
      </EconomyProvider>
    </ProfileProvider>
  )
}

/**
 * Shared responsive application shell combining navigation, profile, economy, and focus timer.
 * Auth routes (`/login`, `/signup`, `/auth/*`) render cleanly without the dashboard chrome.
 */
export function AppShell(props: AppShellProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background text-foreground" />
      }
    >
      <AppShellInner {...props} />
    </Suspense>
  )
}
