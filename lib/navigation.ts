import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck2,
  Flame,
  LayoutDashboard,
  Lightbulb,
  Route,
  Settings,
  Target,
  User,
} from "lucide-react"
import type { NavGroup, NavItem } from "@/lib/types"

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      {
        title: "Overview",
        mobileLabel: "Overview",
        description:
          "Your daily snapshot of study progress, active goals, and learning companion.",
        href: "/",
        icon: LayoutDashboard,
        group: "workspace",
        inMobileBar: true,
      },
      {
        title: "My Learning",
        mobileLabel: "Learning",
        description:
          "Organize your study topics, resources, and current progress in one place.",
        href: "/learning",
        icon: BookOpen,
        group: "workspace",
        inMobileBar: true,
      },
      {
        title: "Daily Planner",
        mobileLabel: "Planner",
        description:
          "Plan today's study tasks, track focus sessions, and carry over unfinished work.",
        href: "/planner",
        icon: CalendarCheck2,
        group: "workspace",
        inMobileBar: true,
      },
      {
        title: "Learning Paths",
        mobileLabel: "Paths",
        description:
          "Follow structured step-by-step roadmaps toward mastery in each subject.",
        href: "/paths",
        icon: Route,
        group: "workspace",
        inMobileBar: true,
      },
      {
        title: "Goals & Milestones",
        mobileLabel: "Goals",
        description:
          "Set learning targets, break them into milestones, and fund future goals.",
        href: "/goals",
        icon: Target,
        group: "workspace",
      },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    items: [
      {
        title: "Analytics",
        mobileLabel: "Analytics",
        description:
          "Explore weekly study trends, focus time breakdowns, and topic progress.",
        href: "/analytics",
        icon: BarChart3,
        group: "insights",
      },
      {
        title: "Consistency & Streaks",
        mobileLabel: "Streaks",
        description:
          "Monitor your active streak, longest run, freeze days, and activity heatmap.",
        href: "/streaks",
        icon: Flame,
        group: "insights",
        inMobileBar: true,
      },
      {
        title: "Learning Insights",
        mobileLabel: "Insights",
        description:
          "Review smart recommendations and patterns to improve your study habits.",
        href: "/insights",
        icon: Lightbulb,
        group: "insights",
      },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      {
        title: "Achievements",
        mobileLabel: "Badges",
        description:
          "Celebrate earned badges, companion milestones, and consistency rewards.",
        href: "/achievements",
        icon: Award,
        group: "personal",
      },
      {
        title: "Profile",
        mobileLabel: "Profile",
        description:
          "Manage your learner profile, companion identity, and personal stats.",
        href: "/profile",
        icon: User,
        group: "personal",
      },
      {
        title: "Settings",
        mobileLabel: "Settings",
        description:
          "Customize your study preferences, theme mode, and notification settings.",
        href: "/settings",
        icon: Settings,
        group: "personal",
      },
    ],
  },
]

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items)

export const MOBILE_BAR_ITEMS: NavItem[] = ALL_NAV_ITEMS.filter(
  (item) => item.inMobileBar
)

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/"
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function getActiveNavItem(pathname: string): NavItem {
  return (
    ALL_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href)) ??
    ALL_NAV_ITEMS[0]
  )
}
