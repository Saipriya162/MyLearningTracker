"use client"

import { useTransition } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Award, LogOut, Settings, User } from "lucide-react"
import { logoutAction } from "@/app/auth/actions"
import { getInitials } from "@/lib/avatar"
import { getActiveNavItem } from "@/lib/navigation"
import { PersonalAvatar } from "@/components/companion/personal-avatar"
import { useProfile } from "@/components/profile/profile-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import { MobileSheetMenu } from "@/components/layout/mobile-nav"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Sticky top header with mobile menu trigger, active page title, theme toggle, and user menu.
 */
export function TopBar() {
  const pathname = usePathname()
  const activeItem = getActiveNavItem(pathname)
  const { profile, isAvatarFinalized } = useProfile()
  const [isPending, startTransition] = useTransition()

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-sm md:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <MobileSheetMenu />
        <p className="truncate font-heading text-base font-semibold tracking-tight text-foreground md:text-lg">
          {activeItem.title}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11 rounded-full"
                aria-label="Open user menu"
              />
            }
          >
            {isAvatarFinalized && profile.avatarConfig ? (
              <PersonalAvatar
                presetId={profile.avatarConfig.presetId}
                name={profile.displayName}
                size={34}
                animated={false}
              />
            ) : (
              <Avatar>
                <AvatarFallback className="bg-primary/10 font-medium text-primary">
                  {getInitials(profile.displayName)}
                </AvatarFallback>
              </Avatar>
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="py-2 font-normal">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {profile.displayName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {profile.email}
                  </span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="min-h-11 gap-2 px-2.5"
              render={<Link href="/profile" />}
            >
              <User className="size-4" />
              <span>
                {isAvatarFinalized ? "Profile" : "Create your avatar"}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11 gap-2 px-2.5"
              render={<Link href="/achievements" />}
            >
              <Award className="size-4" />
              <span>Achievements</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11 gap-2 px-2.5"
              render={<Link href="/settings" />}
            >
              <Settings className="size-4" />
              <span>Settings</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              disabled={isPending}
              onClick={() => {
                startTransition(async () => {
                  await logoutAction()
                })
              }}
              className="min-h-11 gap-2 px-2.5"
            >
              <LogOut className="size-4" />
              <span>{isPending ? "Signing out..." : "Sign out"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
