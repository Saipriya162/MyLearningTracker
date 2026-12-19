"use client"

import { useState } from "react"
import { CalendarCheck2, Plus } from "lucide-react"
import type { PlannerTask, Topic } from "@/lib/types"
import { MOCK_USER_ID } from "@/lib/mock-data"
import {
  PLANNER_TODAY_DATE,
  type SanitizedTaskInput,
  formatSelectedDayHeading,
  formatWeekRangeLabel,
  getDailyPlanSummary,
  getWeekDays,
  getWeekStartIso,
  shiftWeekIso,
} from "@/lib/planner"
import { useEconomy } from "@/components/companion/economy-provider"
import { FocusTimer } from "@/components/focus/focus-timer"
import { DailyProgressCard } from "@/components/planner/daily-progress-card"
import { DeleteTaskDialog } from "@/components/planner/delete-task-dialog"
import { TaskFormDialog } from "@/components/planner/task-form-dialog"
import { TaskRow } from "@/components/planner/task-row"
import { WeekStrip } from "@/components/planner/week-strip"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface PlannerWorkspaceProps {
  initialTasks: PlannerTask[]
  topics: Topic[]
}

/**
 * Interactive Daily Planner workspace with week strip, task CRUD, and daily progress ring.
 */
export function PlannerWorkspace({
  initialTasks,
  topics,
}: PlannerWorkspaceProps) {
  const { awardTaskCompletion } = useEconomy()
  const [tasks, setTasks] = useState<PlannerTask[]>(initialTasks)
  const [selectedDate, setSelectedDate] = useState<string>(PLANNER_TODAY_DATE)
  const [weekStartIso, setWeekStartIso] = useState<string>(() =>
    getWeekStartIso(PLANNER_TODAY_DATE)
  )

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null)
  const [deletingTask, setDeletingTask] = useState<PlannerTask | null>(null)

  const topicTitleById = new Map<string, string>(
    topics.map((topic) => [topic.id, topic.title])
  )

  const weekDays = getWeekDays(weekStartIso, tasks, PLANNER_TODAY_DATE)
  const weekRangeLabel = formatWeekRangeLabel(weekStartIso)
  const dayTasks = tasks.filter((task) => task.date === selectedDate)
  const summary = getDailyPlanSummary(dayTasks)
  const dayHeading = formatSelectedDayHeading(selectedDate)

  function handlePrevWeek() {
    setWeekStartIso((prev) => shiftWeekIso(prev, -1))
  }

  function handleNextWeek() {
    setWeekStartIso((prev) => shiftWeekIso(prev, 1))
  }

  function handleJumpToday() {
    setWeekStartIso(getWeekStartIso(PLANNER_TODAY_DATE))
    setSelectedDate(PLANNER_TODAY_DATE)
  }

  function handleToggleDone(taskId: string) {
    const target = tasks.find((task) => task.id === taskId)
    if (target && !target.done) {
      awardTaskCompletion(target.id, target.title)
    }
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      )
    )
  }

  function handleOpenCreate() {
    setEditingTask(null)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleOpenEdit(task: PlannerTask) {
    setEditingTask(task)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleSaveTask(data: SanitizedTaskInput, existingTaskId?: string) {
    if (existingTaskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === existingTaskId
            ? {
                ...task,
                title: data.title,
                topicId: data.topicId,
                date: data.date,
                minutesPlanned: data.minutesPlanned,
              }
            : task
        )
      )
    } else {
      const newTask: PlannerTask = {
        id: `task-${Date.now()}`,
        userId: MOCK_USER_ID,
        topicId: data.topicId,
        title: data.title,
        date: data.date,
        done: false,
        minutesPlanned: data.minutesPlanned,
      }
      setTasks((prev) => [...prev, newTask])
    }

    setSelectedDate(data.date)
    setWeekStartIso(getWeekStartIso(data.date))
  }

  function handleConfirmDelete(taskId: string) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Daily Planner
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Schedule study blocks, check off completed work, and track daily momentum.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Add task</span>
        </Button>
      </section>

      <WeekStrip
        weekRangeLabel={weekRangeLabel}
        days={weekDays}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onJumpToday={handleJumpToday}
      />

      <section
        aria-label="Selected day tasks and progress"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-8">
          <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
            <CardHeader className="pb-5">
              <CardTitle className="text-base font-semibold">
                {dayHeading}
              </CardTitle>
              <CardDescription>
                {summary.totalTasks === 0
                  ? "No tasks scheduled for this day"
                  : `${summary.completedTasks} of ${summary.totalTasks} tasks completed`}
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-1">
              {dayTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border px-6 py-10 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <CalendarCheck2 className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <h2 className="font-heading text-base font-semibold text-foreground">
                      Nothing planned for {dayHeading}
                    </h2>
                    <p className="max-w-sm text-sm text-muted-foreground">
                      Add a focused study task to start building your plan for this day.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={handleOpenCreate}
                    className="min-h-11 rounded-xl px-4"
                  >
                    <Plus className="size-4" />
                    <span>Add task for this day</span>
                  </Button>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {dayTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      topicTitle={
                        task.topicId
                          ? (topicTitleById.get(task.topicId) ?? null)
                          : null
                      }
                      onToggleDone={handleToggleDone}
                      onEdit={handleOpenEdit}
                      onDelete={setDeletingTask}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <FocusTimer />
          <DailyProgressCard dayLabel={dayHeading} summary={summary} />
        </div>
      </section>

      <TaskFormDialog
        open={formOpen}
        sessionKey={formSessionKey}
        task={editingTask}
        defaultDate={selectedDate}
        topics={topics}
        onOpenChange={setFormOpen}
        onSave={handleSaveTask}
      />

      <DeleteTaskDialog
        task={deletingTask}
        onOpenChange={(open) => {
          if (!open) setDeletingTask(null)
        }}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  )
}
