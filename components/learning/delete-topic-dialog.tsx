"use client"

import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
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
  onConfirmDelete: (topicId: string) => Promise<string | null>
}

/**
 * Confirmation dialog before permanently removing a topic from Supabase.
 */
export function DeleteTopicDialog({
  topic,
  onOpenChange,
  onConfirmDelete,
}: DeleteTopicDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    if (isDeleting) return
    if (!nextOpen) {
      setDeleteError(null)
    }
    onOpenChange(nextOpen)
  }

  async function handleConfirm() {
    if (!topic || isDeleting) return
    setDeleteError(null)
    setIsDeleting(true)
    try {
      const error = await onConfirmDelete(topic.id)
      if (error) {
        setDeleteError(error)
        return
      }
      setDeleteError(null)
      onOpenChange(false)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={topic !== null} onOpenChange={handleOpenChange}>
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

        {deleteError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{deleteError}</span>
          </div>
        )}

        <DialogFooter className="-mx-6 -mb-6 rounded-b-2xl px-6 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={() => handleOpenChange(false)}
            className="min-h-11 rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="min-h-11 gap-2 rounded-xl px-4"
          >
            {isDeleting && <Loader2 className="size-4 animate-spin" />}
            <span>{isDeleting ? "Deleting..." : "Delete topic"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
