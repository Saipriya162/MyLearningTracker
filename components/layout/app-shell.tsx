"use client"

import * as React from "react"
import { Suspense, useState } from "react"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { TopBar } from "@/components/layout/top-bar"
import { MobileBottomNav } from "@/components/layout/mobile-nav"

/**
 * Shared responsive application shell combining desktop sidebar, top bar, and mobile nav.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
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
    </div>
  )
}
