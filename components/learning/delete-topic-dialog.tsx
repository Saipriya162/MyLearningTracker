"use client"

import type { Topic } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface DeleteTopicDialogProps {
  topic: Topic | null
  onOpenChange: (open: boolean) => void
  onConfirmDelete: (topicId: string) => void
}

/**
 * Confirmation dialog before permanently removing a topic from local state.
 */
export function DeleteTopicDialog({
  topic,
  onOpenChange,
  onConfirmDelete,
}: DeleteTopicDialogProps) {
  return (
    <Dialog open={topic !== null} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete topic</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove{" "}
            <span className="font-medium text-foreground">
              {topic?.title}
            </span>
            ? This action cannot be undone.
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
              if (!topic) return
              onConfirmDelete(topic.id)
              onOpenChange(false)
            }}
            className="min-h-11 rounded-xl px-4"
          >
            Delete topic
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
