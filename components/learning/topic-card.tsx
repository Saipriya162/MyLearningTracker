"use client"

import { Pencil, Trash2 } from "lucide-react"
import { cn } from "cn"
import type { Topic } from "@/lib/types"
import { TOPIC_STATUS_META } from "@/lib/learning"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ProgressRing } from "@/components/ui/progress-ring"

interface TopicCardProps {
  topic: Topic
  onEdit: (topic: Topic) => void
  onDelete: (topic: Topic) => void
}

/**
 * Displays a learning topic with its category, status badge, circular progress, and actions.
 */
export function TopicCard({ topic, onEdit, onDelete }: TopicCardProps) {
  const statusMeta = TOPIC_STATUS_META[topic.status]

  return (
    <Card className="flex flex-col justify-between rounded-2xl p-6 shadow-sm transition-shadow duration-200 hover:shadow-md [--card-spacing:0px]">
      <CardHeader className="pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <Badge
              variant="secondary"
              className={cn("font-medium", statusMeta.badgeClassName)}
            >
              {statusMeta.label}
            </Badge>
            <CardTitle className="line-clamp-2 text-base font-semibold">
              {topic.title}
            </CardTitle>
            <CardDescription className="truncate">
              {topic.category}
            </CardDescription>
          </div>

          <ProgressRing
            value={topic.progress}
            max={100}
            size={76}
            strokeWidth={7}
            label={`${topic.progress}%`}
            indicatorClassName={statusMeta.ringClassName}
            className="shrink-0"
          />
        </div>
      </CardHeader>

      <CardContent className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 gap-1.5 rounded-xl px-3 text-muted-foreground hover:text-foreground"
          onClick={() => onEdit(topic)}
          aria-label={`Edit ${topic.title}`}
        >
          <Pencil className="size-4" />
          <span>Edit</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="min-h-11 gap-1.5 rounded-xl px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(topic)}
          aria-label={`Delete ${topic.title}`}
        >
          <Trash2 className="size-4" />
          <span>Delete</span>
        </Button>
      </CardContent>
    </Card>
  )
}
