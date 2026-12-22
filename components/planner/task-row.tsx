"use client"

import { Clock, Pencil, Trash2 } from "lucide-react"
import { cn } from "cn"
import type { PlannerTask } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

interface TaskRowProps {
  task: PlannerTask
  topicTitle: string | null
  isUpdating?: boolean
  onToggleDone: (taskId: string) => void
  onEdit: (task: PlannerTask) => void
  onDelete: (task: PlannerTask) => void
}

/**
 * Displays a single planner task row with checkbox, linked topic, planned minutes, and actions.
 */
export function TaskRow({
  task,
  topicTitle,
  isUpdating = false,
  onToggleDone,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const checkboxId = `planner-task-${task.id}`

  return (
    <li
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3 py-2.5 transition-colors duration-150",
        task.done ? "bg-muted/40" : "bg-card hover:bg-muted/30"
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <label
          htmlFor={checkboxId}
          className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg"
        >
          <Checkbox
            id={checkboxId}
            checked={task.done}
            disabled={isUpdating}
            onCheckedChange={() => onToggleDone(task.id)}
            aria-label={`Mark "${task.title}" as ${task.done ? "incomplete" : "complete"}`}
          />
        </label>

        <div className="min-w-0 flex-1 py-1.5">
          <label
            htmlFor={checkboxId}
            className={cn(
              "block cursor-pointer text-sm leading-snug font-medium text-foreground",
              task.done && "text-muted-foreground line-through"
            )}
          >
            {task.title}
          </label>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-[11px]">
              {topicTitle ?? "General study"}
            </Badge>

            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
              <Clock className="size-3" />
              {task.minutesPlanned} min
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          className="size-11 rounded-xl text-muted-foreground hover:text-foreground"
          aria-label={`Edit ${task.title}`}
        >
          <Pencil className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task)}
          className="size-11 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete ${task.title}`}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  )
}
