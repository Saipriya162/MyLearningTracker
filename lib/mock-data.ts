import type {
  Achievement,
  CoinTransaction,
  Companion,
  FocusSession,
  FutureGoal,
  Goal,
  LearningPath,
  Milestone,
  PathStep,
  PlannerTask,
  Topic,
} from "@/lib/types"

export const MOCK_USER_ID = "user-alex-01"

export const MOCK_TOPICS: Topic[] = [
  {
    id: "topic-1",
    userId: MOCK_USER_ID,
    title: "TypeScript Deep Dive",
    category: "Programming",
    status: "in_progress",
    progress: 72,
    createdAt: "2026-11-02T09:00:00Z",
  },
  {
    id: "topic-2",
    userId: MOCK_USER_ID,
    title: "Next.js App Router",
    category: "Web Development",
    status: "in_progress",
    progress: 60,
    createdAt: "2026-11-08T10:30:00Z",
  },
  {
    id: "topic-3",
    userId: MOCK_USER_ID,
    title: "PostgreSQL & Row Level Security",
    category: "Databases",
    status: "in_progress",
    progress: 45,
    createdAt: "2026-11-14T14:15:00Z",
  },
  {
    id: "topic-4",
    userId: MOCK_USER_ID,
    title: "Tailwind CSS Design Systems",
    category: "UI Design",
    status: "completed",
    progress: 100,
    createdAt: "2026-10-20T08:45:00Z",
  },
  {
    id: "topic-5",
    userId: MOCK_USER_ID,
    title: "Data Structures & Algorithms",
    category: "Computer Science",
    status: "paused",
    progress: 30,
    createdAt: "2026-10-28T16:00:00Z",
  },
  {
    id: "topic-6",
    userId: MOCK_USER_ID,
    title: "System Design Fundamentals",
    category: "Architecture",
    status: "not_started",
    progress: 0,
    createdAt: "2026-12-10T11:00:00Z",
  },
]

export const MOCK_LEARNING_PATHS: LearningPath[] = [
  {
    id: "path-1",
    userId: MOCK_USER_ID,
    title: "Full-Stack Next.js Mastery",
    description:
      "Go from React fundamentals to production App Router apps with TypeScript, Tailwind CSS, and Supabase.",
  },
  {
    id: "path-2",
    userId: MOCK_USER_ID,
    title: "Database & Backend Foundations",
    description:
      "Design relational schemas, write reliable SQL queries, and secure user data with Row Level Security.",
  },
]

export const MOCK_PATH_STEPS: PathStep[] = [
  {
    id: "step-1",
    pathId: "path-1",
    title: "TypeScript types, generics, and narrowing",
    position: 1,
    completed: true,
  },
  {
    id: "step-2",
    pathId: "path-1",
    title: "Tailwind CSS tokens and responsive layouts",
    position: 2,
    completed: true,
  },
  {
    id: "step-3",
    pathId: "path-1",
    title: "Server vs Client Components in App Router",
    position: 3,
    completed: true,
  },
  {
    id: "step-4",
    pathId: "path-1",
    title: "Data fetching, caching, and streaming",
    position: 4,
    completed: false,
  },
  {
    id: "step-5",
    pathId: "path-1",
    title: "Authentication and protected routes",
    position: 5,
    completed: false,
  },
  {
    id: "step-6",
    pathId: "path-2",
    title: "Relational modeling and foreign keys",
    position: 1,
    completed: true,
  },
  {
    id: "step-7",
    pathId: "path-2",
    title: "Indexes, joins, and query optimization",
    position: 2,
    completed: true,
  },
  {
    id: "step-8",
    pathId: "path-2",
    title: "Supabase Row Level Security policies",
    position: 3,
    completed: false,
  },
  {
    id: "step-9",
    pathId: "path-2",
    title: "Migrations and production backups",
    position: 4,
    completed: false,
  },
]

export const MOCK_PLANNER_TASKS: PlannerTask[] = [
  {
    id: "task-1",
    userId: MOCK_USER_ID,
    topicId: "topic-2",
    title: "Read Next.js Server & Client boundary docs",
    date: "2026-12-18",
    done: true,
    minutesPlanned: 30,
  },
  {
    id: "task-2",
    userId: MOCK_USER_ID,
    topicId: "topic-1",
    title: "Practice discriminated unions with 5 exercises",
    date: "2026-12-18",
    done: true,
    minutesPlanned: 45,
  },
  {
    id: "task-3",
    userId: MOCK_USER_ID,
    topicId: "topic-3",
    title: "Draft RLS policies for user-owned tables",
    date: "2026-12-18",
    done: false,
    minutesPlanned: 40,
  },
  {
    id: "task-4",
    userId: MOCK_USER_ID,
    topicId: "topic-2",
    title: "Build dashboard summary cards prototype",
    date: "2026-12-18",
    done: false,
    minutesPlanned: 50,
  },
  {
    id: "task-5",
    userId: MOCK_USER_ID,
    topicId: "topic-5",
    title: "Review binary tree traversal notes",
    date: "2026-12-17",
    done: true,
    minutesPlanned: 35,
  },
  {
    id: "task-6",
    userId: MOCK_USER_ID,
    topicId: "topic-1",
    title: "Refactor helper types without using any",
    date: "2026-12-17",
    done: true,
    minutesPlanned: 25,
  },
  {
    id: "task-7",
    userId: MOCK_USER_ID,
    topicId: "topic-3",
    title: "Test PostgreSQL joins on focus session logs",
    date: "2026-12-19",
    done: false,
    minutesPlanned: 45,
  },
  {
    id: "task-8",
    userId: MOCK_USER_ID,
    topicId: "topic-6",
    title: "Outline caching strategies for high-read feeds",
    date: "2026-12-19",
    done: false,
    minutesPlanned: 30,
  },
]

interface DailySessionSeed {
  daysAgo: number
  topicId: string
  focusMinutes: number[]
  includeLongBreak?: boolean
}

// Deterministic 30-day schedule anchored to 2026-12-18 (daysAgo 0..29).
const THIRTY_DAY_SEEDS: DailySessionSeed[] = [
  { daysAgo: 29, topicId: "topic-4", focusMinutes: [25, 25] },
  { daysAgo: 28, topicId: "topic-4", focusMinutes: [30, 25], includeLongBreak: true },
  { daysAgo: 27, topicId: "topic-1", focusMinutes: [45] },
  { daysAgo: 26, topicId: "topic-1", focusMinutes: [] }, // Rest day
  { daysAgo: 25, topicId: "topic-1", focusMinutes: [25, 30] },
  { daysAgo: 24, topicId: "topic-2", focusMinutes: [45, 25], includeLongBreak: true },
  { daysAgo: 23, topicId: "topic-5", focusMinutes: [30] },
  { daysAgo: 22, topicId: "topic-2", focusMinutes: [25, 25] },
  { daysAgo: 21, topicId: "topic-3", focusMinutes: [40] },
  { daysAgo: 20, topicId: "topic-4", focusMinutes: [30, 30], includeLongBreak: true },
  { daysAgo: 19, topicId: "topic-1", focusMinutes: [25] },
  { daysAgo: 18, topicId: "topic-1", focusMinutes: [] }, // Rest day
  { daysAgo: 17, topicId: "topic-2", focusMinutes: [45, 25] },
  { daysAgo: 16, topicId: "topic-3", focusMinutes: [35, 25], includeLongBreak: true },
  { daysAgo: 15, topicId: "topic-1", focusMinutes: [50] },
  { daysAgo: 14, topicId: "topic-2", focusMinutes: [25, 25] },
  { daysAgo: 13, topicId: "topic-3", focusMinutes: [45] },
  { daysAgo: 12, topicId: "topic-1", focusMinutes: [30, 30], includeLongBreak: true },
  { daysAgo: 11, topicId: "topic-5", focusMinutes: [25] },
  { daysAgo: 10, topicId: "topic-2", focusMinutes: [45, 25] },
  { daysAgo: 9, topicId: "topic-3", focusMinutes: [30, 30] },
  { daysAgo: 8, topicId: "topic-1", focusMinutes: [50, 25], includeLongBreak: true },
  { daysAgo: 7, topicId: "topic-2", focusMinutes: [40] },
  { daysAgo: 6, topicId: "topic-3", focusMinutes: [25, 25] },
  { daysAgo: 5, topicId: "topic-1", focusMinutes: [45, 30], includeLongBreak: true },
  { daysAgo: 4, topicId: "topic-2", focusMinutes: [35] },
  { daysAgo: 3, topicId: "topic-3", focusMinutes: [25, 45] },
  { daysAgo: 2, topicId: "topic-1", focusMinutes: [40, 25], includeLongBreak: true },
  { daysAgo: 1, topicId: "topic-5", focusMinutes: [35, 25] },
  { daysAgo: 0, topicId: "topic-2", focusMinutes: [45, 30], includeLongBreak: true },
]

function buildThirtyDayFocusSessions(): FocusSession[] {
  const anchorUtc = Date.UTC(2026, 11, 18, 9, 0, 0)
  const sessions: FocusSession[] = []
  let index = 1

  for (const seed of THIRTY_DAY_SEEDS) {
    if (seed.focusMinutes.length === 0) {
      continue
    }

    let cursorMs = anchorUtc - seed.daysAgo * 24 * 60 * 60 * 1000

    seed.focusMinutes.forEach((minutes, blockIdx) => {
      sessions.push({
        id: `session-${index++}`,
        userId: MOCK_USER_ID,
        topicId: seed.topicId,
        startedAt: new Date(cursorMs).toISOString(),
        minutes,
        type: "focus",
      })
      cursorMs += minutes * 60 * 1000

      const isLastBlock = blockIdx === seed.focusMinutes.length - 1
      if (!isLastBlock) {
        sessions.push({
          id: `session-${index++}`,
          userId: MOCK_USER_ID,
          topicId: null,
          startedAt: new Date(cursorMs).toISOString(),
          minutes: 5,
          type: "short_break",
        })
        cursorMs += 5 * 60 * 1000
      } else if (seed.includeLongBreak) {
        sessions.push({
          id: `session-${index++}`,
          userId: MOCK_USER_ID,
          topicId: null,
          startedAt: new Date(cursorMs).toISOString(),
          minutes: 15,
          type: "long_break",
        })
      }
    })
  }

  return sessions
}

export const MOCK_FOCUS_SESSIONS: FocusSession[] = buildThirtyDayFocusSessions()

export const MOCK_GOALS: Goal[] = [
  {
    id: "goal-1",
    userId: MOCK_USER_ID,
    title: "Ship Personal Learning Tracker MVP",
    targetDate: "2027-01-15",
    status: "active",
  },
  {
    id: "goal-2",
    userId: MOCK_USER_ID,
    title: "Complete PostgreSQL & RLS Security Track",
    targetDate: "2027-02-01",
    status: "active",
  },
  {
    id: "goal-3",
    userId: MOCK_USER_ID,
    title: "Master Tailwind Design Tokens",
    targetDate: "2026-12-01",
    status: "completed",
  },
]

export const MOCK_MILESTONES: Milestone[] = [
  {
    id: "milestone-1",
    goalId: "goal-1",
    title: "Set up theme system and shared app shell",
    done: true,
  },
  {
    id: "milestone-2",
    goalId: "goal-1",
    title: "Build interactive planner and focus timer",
    done: false,
  },
  {
    id: "milestone-3",
    goalId: "goal-1",
    title: "Connect Supabase persistence with RLS",
    done: false,
  },
  {
    id: "milestone-4",
    goalId: "goal-2",
    title: "Model relational tables and foreign keys",
    done: true,
  },
  {
    id: "milestone-5",
    goalId: "goal-2",
    title: "Write per-user RLS policies for every table",
    done: false,
  },
  {
    id: "milestone-6",
    goalId: "goal-3",
    title: "Configure light/dark semantic CSS variables",
    done: true,
  },
]

export const MOCK_COMPANION: Companion = {
  id: "companion-1",
  userId: MOCK_USER_ID,
  name: "Lumi",
  species: "owl",
  level: 7,
  xp: 1420,
  mood: "focused",
  coins: 485,
  lastActive: "2026-12-18T14:20:00Z",
}

export const MOCK_FUTURE_GOALS: FutureGoal[] = [
  {
    id: "future-1",
    userId: MOCK_USER_ID,
    title: "Ergonomic Mechanical Keyboard",
    coinTarget: 800,
    coinsSaved: 485,
  },
  {
    id: "future-2",
    userId: MOCK_USER_ID,
    title: "Developer Laptop Upgrade",
    coinTarget: 5000,
    coinsSaved: 1250,
  },
]

export const MOCK_COIN_TRANSACTIONS: CoinTransaction[] = [
  {
    id: "tx-1",
    userId: MOCK_USER_ID,
    amount: 45,
    reason: "Completed 75m deep focus sessions",
    createdAt: "2026-12-18T10:45:00Z",
  },
  {
    id: "tx-2",
    userId: MOCK_USER_ID,
    amount: 25,
    reason: "14-day consistency streak bonus",
    createdAt: "2026-12-17T20:00:00Z",
  },
  {
    id: "tx-3",
    userId: MOCK_USER_ID,
    amount: 30,
    reason: "Completed daily planner tasks",
    createdAt: "2026-12-17T18:15:00Z",
  },
  {
    id: "tx-4",
    userId: MOCK_USER_ID,
    amount: -150,
    reason: "Saved coins toward Ergonomic Mechanical Keyboard",
    createdAt: "2026-12-15T12:00:00Z",
  },
  {
    id: "tx-5",
    userId: MOCK_USER_ID,
    amount: 60,
    reason: "Reached milestone: Model relational tables",
    createdAt: "2026-12-12T16:30:00Z",
  },
]

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach-1",
    title: "First Spark",
    description: "Complete your very first 25-minute focus session.",
    icon: "Sparkles",
    category: "focus",
    tier: "Starter",
    progress: 1,
    target: 1,
    unit: "session",
    unlockedAt: "2026-11-19T10:00:00Z",
  },
  {
    id: "ach-2",
    title: "Week of Wonder",
    description: "Maintain a 7-day study streak without missing a day.",
    icon: "Flame",
    category: "consistency",
    tier: "7 Days",
    progress: 7,
    target: 7,
    unit: "days",
    unlockedAt: "2026-12-08T19:00:00Z",
  },
  {
    id: "ach-3",
    title: "Monthly Rhythm",
    description: "Complete a full 30-day study streak in a month.",
    icon: "CalendarCheck2",
    category: "consistency",
    tier: "30 Days",
    progress: 18,
    target: 30,
    unit: "days",
    unlockedAt: null,
  },
  {
    id: "ach-4",
    title: "365-Day Year Legend",
    description: "Stay consistent across 365 days in a year.",
    icon: "Trophy",
    category: "consistency",
    tier: "365 Days",
    progress: 18,
    target: 365,
    unit: "days",
    unlockedAt: null,
  },
  {
    id: "ach-5",
    title: "Milestone Builder",
    description: "Complete learning goal milestones on your roadmap.",
    icon: "Target",
    category: "milestones",
    tier: "Milestone",
    progress: 3,
    target: 3,
    unit: "milestones",
    unlockedAt: "2026-12-01T14:00:00Z",
  },
  {
    id: "ach-6",
    title: "Deep Focus Century",
    description: "Complete 100 focused study blocks across your topics.",
    icon: "Zap",
    category: "focus",
    tier: "100 Blocks",
    progress: 45,
    target: 100,
    unit: "blocks",
    unlockedAt: null,
  },
]
