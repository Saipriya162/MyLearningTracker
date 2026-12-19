import type { LucideIcon } from "lucide-react"

export type NavGroupId = "workspace" | "insights" | "personal"

export interface NavItem {
  title: string
  mobileLabel: string
  description: string
  href: string
  icon: LucideIcon
  group: NavGroupId
  inMobileBar?: boolean
}

export interface NavGroup {
  id: NavGroupId
  label: string
  items: NavItem[]
}

export type TopicStatus = "not_started" | "in_progress" | "completed" | "paused"

export interface Topic {
  id: string
  userId: string
  title: string
  category: string
  status: TopicStatus
  progress: number
  createdAt: string
}

export interface LearningPath {
  id: string
  userId: string
  title: string
  description: string
}

export interface PathStep {
  id: string
  pathId: string
  title: string
  position: number
  completed: boolean
}

export interface PlannerTask {
  id: string
  userId: string
  topicId: string | null
  title: string
  date: string
  done: boolean
  minutesPlanned: number
}

export type FocusSessionType = "focus" | "short_break" | "long_break"

export interface FocusSession {
  id: string
  userId: string
  topicId: string | null
  startedAt: string
  minutes: number
  type: FocusSessionType
}

export type GoalStatus = "active" | "completed" | "paused"

export interface Goal {
  id: string
  userId: string
  title: string
  targetDate: string
  status: GoalStatus
}

export interface Milestone {
  id: string
  goalId: string
  title: string
  done: boolean
}

export type CompanionMood =
  | "focused"
  | "sleepy"
  | "uninterested"
  | "needs_rest"

export type CompanionSpecies = "owl" | "fox" | "sprout"

export interface Companion {
  id: string
  userId: string
  name: string
  species: CompanionSpecies
  level: number
  xp: number
  mood: CompanionMood
  coins: number
  lastActive: string
}

export interface FutureGoal {
  id: string
  userId: string
  title: string
  coinTarget: number
  coinsSaved: number
}

export interface CoinTransaction {
  id: string
  userId: string
  amount: number
  reason: string
  createdAt: string
}

export type AchievementCategory = "consistency" | "focus" | "milestones" | "companion"

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: AchievementCategory
  tier?: string
  progress?: number
  target?: number
  unit?: string
  unlockedAt: string | null
}

export interface WeeklyActivityPoint {
  date: string
  dayLabel: string
  minutes: number
  sessionsCount: number
}

export interface StreakSummary {
  currentStreak: number
  longestStreak: number
  activeDaysLast30: number
}

export interface TodayTaskPreview extends PlannerTask {
  topicTitle: string | null
  topicCategory: string | null
}

export type FocusTimerStatus = "idle" | "running" | "paused"

export type FocusTimerDurations = Record<FocusSessionType, number>

export interface FocusTimerSettings {
  durations: FocusTimerDurations
  autoSwitch: boolean
  soundEnabled: boolean
}

export type AvatarPresetId =
  | "boy-hoodie"
  | "boy-glasses"
  | "girl-sweater"
  | "girl-headphones"

export interface UserAvatarConfig {
  presetId: AvatarPresetId
  avatarName: string
  finalized: boolean
}

export interface UserProfile {
  id: string
  displayName: string
  email: string
  avatarConfig: UserAvatarConfig | null
}

export interface EconomyReward {
  coins: number
  xp: number
}

export interface LevelProgress {
  level: number
  title: string
  totalXp: number
  xpIntoLevel: number
  xpRequired: number
  xpToNextLevel: number
  percent: number
}

export type HeatmapIntensity = 0 | 1 | 2 | 3 | 4

export interface HeatmapCell {
  date: string
  formattedDate: string
  minutes: number
  sessionsCount: number
  intensity: HeatmapIntensity
  isFuture: boolean
}

export interface HeatmapWeek {
  weekStartDate: string
  monthLabel: string | null
  days: HeatmapCell[]
}

export interface ActivityHeatmapData {
  weeks: HeatmapWeek[]
  totalMinutes: number
  activeDays: number
}

export interface MonthlyActivityPoint {
  date: string
  label: string
  minutes: number
  hours: number
  sessionsCount: number
}

export interface TopicHoursPoint {
  topicId: string
  topicTitle: string
  category: string
  minutes: number
  hours: number
  percent: number
}

export interface AnalyticsSummary {
  totalMinutes: number
  totalHours: number
  totalSessions: number
  averageSessionMinutes: number
  activeDays: number
}

export type InsightCategory = "schedule" | "topics" | "habits" | "consistency"

export interface LearningInsight {
  id: string
  category: InsightCategory
  title: string
  description: string
  metricLabel: string
  actionLabel: string
  actionHref: string
}

export interface InsightsSummary {
  bestStudyWindow: string
  bestWindowMinutes: number
  neglectedTopicsCount: number
  breakSessionsCount: number
  insights: LearningInsight[]
}
