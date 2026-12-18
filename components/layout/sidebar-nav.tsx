"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import { cn } from "cn"
import { NAV_GROUPS, isNavItemActive } from "@/lib/navigation"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface SidebarNavProps {
  collapsed: boolean
  onToggleCollapse: () => void
}

/**
 * Collapsible desktop sidebar displaying the three navigation groups from docs/PROJECT.md.
 */
export function SidebarNav({ collapsed, onToggleCollapse }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 md:flex",
        collapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 font-heading text-sm font-semibold tracking-tight text-sidebar-foreground transition-colors duration-150 hover:text-primary"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="size-4" />
            </span>
            <span className="truncate">Learning Tracker</span>
          </Link>
        )}

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onToggleCollapse}
                className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
              />
            }
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </TooltipTrigger>
          <TooltipContent side="right">
            {collapsed ? "Expand sidebar" : "Collapse sidebar"}
          </TooltipContent>
        </Tooltip>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.id} className="space-y-1.5">
            {collapsed ? (
              groupIndex > 0 && <Separator className="mx-auto my-2 w-8" />
            ) : (
              <p className="px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
            )}

            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isNavItemActive(pathname, item.href)
                const Icon = item.icon

                const linkClasses = cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-150",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )

                if (collapsed) {
                  return (
                    <li key={item.href}>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Link
                              href={item.href}
                              aria-current={active ? "page" : undefined}
                              aria-label={item.title}
                              className={linkClasses}
                            />
                          }
                        >
                          <Icon className="size-4 shrink-0" />
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  )
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={linkClasses}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
