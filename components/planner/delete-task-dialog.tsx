"use client"

import type { PlannerTask } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface DeleteTaskDialogProps {
  task: PlannerTask | null
  onOpenChange: (open: boolean) => void
  onConfirmDelete: (taskId: string) => void
}

/**
 * Confirmation dialog before removing a task from the daily planner.
 */
export function DeleteTaskDialog({
  task,
  onOpenChange,
  onConfirmDelete,
}: DeleteTaskDialogProps) {
  return (
    <Dialog open={task !== null} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete task</DialogTitle>
          <DialogDescription>
            Remove{" "}
            <span className="font-medium text-foreground">{task?.title}</span>{" "}
            from your planner?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-11 rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (!task) return
              onConfirmDelete(task.id)
              onOpenChange(false)
            }}
            className="min-h-11 rounded-xl px-4"
          >
            Delete task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
