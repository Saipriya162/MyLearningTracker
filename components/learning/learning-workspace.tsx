"use client"

import { useState } from "react"
import { BookOpen, Plus } from "lucide-react"
import type { Topic } from "@/lib/types"
import {
  TOPIC_STATUS_META,
  TOPIC_STATUS_ORDER,
  type SanitizedTopicInput,
  type TopicFilterValue,
} from "@/lib/learning"
import { MOCK_USER_ID } from "@/lib/mock-data"
import { DeleteTopicDialog } from "@/components/learning/delete-topic-dialog"
import { TopicCard } from "@/components/learning/topic-card"
import { TopicFormDialog } from "@/components/learning/topic-form-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface LearningWorkspaceProps {
  initialTopics: Topic[]
}

const FILTER_OPTIONS: TopicFilterValue[] = ["all", ...TOPIC_STATUS_ORDER]

function isTopicFilterValue(value: unknown): value is TopicFilterValue {
  return (
    typeof value === "string" &&
    FILTER_OPTIONS.includes(value as TopicFilterValue)
  )
}

/**
 * Interactive My Learning workspace with status filter tabs and Add/Edit/Delete topic dialogs.
 */
export function LearningWorkspace({ initialTopics }: LearningWorkspaceProps) {
  const [topics, setTopics] = useState<Topic[]>(initialTopics)
  const [activeFilter, setActiveFilter] = useState<TopicFilterValue>("all")

  const [formOpen, setFormOpen] = useState(false)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null)
  const [deletingTopic, setDeletingTopic] = useState<Topic | null>(null)

  const filteredTopics =
    activeFilter === "all"
      ? topics
      : topics.filter((topic) => topic.status === activeFilter)

  function getCountForFilter(filter: TopicFilterValue): number {
    if (filter === "all") return topics.length
    return topics.filter((topic) => topic.status === filter).length
  }

  function handleOpenCreate() {
    setEditingTopic(null)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleOpenEdit(topic: Topic) {
    setEditingTopic(topic)
    setFormSessionKey((prev) => prev + 1)
    setFormOpen(true)
  }

  function handleSaveTopic(
    data: SanitizedTopicInput,
    existingTopicId?: string
  ) {
    if (existingTopicId) {
      setTopics((prev) =>
        prev.map((topic) =>
          topic.id === existingTopicId
            ? {
                ...topic,
                title: data.title,
                category: data.category,
                status: data.status,
                progress: data.progress,
              }
            : topic
        )
      )
      return
    }

    const newTopic: Topic = {
      id: `topic-${Date.now()}`,
      userId: MOCK_USER_ID,
      title: data.title,
      category: data.category,
      status: data.status,
      progress: data.progress,
      createdAt: new Date().toISOString(),
    }

    setTopics((prev) => [newTopic, ...prev])
  }

  function handleConfirmDelete(topicId: string) {
    setTopics((prev) => prev.filter((topic) => topic.id !== topicId))
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            My Learning
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Track your study topics, monitor progress, and keep everything organized.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="min-h-11 self-start rounded-xl px-4 sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Add topic</span>
        </Button>
      </section>

      <Tabs
        value={activeFilter}
        onValueChange={(nextValue) => {
          if (isTopicFilterValue(nextValue)) {
            setActiveFilter(nextValue)
          }
        }}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1 sm:w-fit">
          {FILTER_OPTIONS.map((filter) => {
            const label =
              filter === "all" ? "All" : TOPIC_STATUS_META[filter].label
            const count = getCountForFilter(filter)

            return (
              <TabsTrigger
                key={filter}
                value={filter}
                className="min-h-11 rounded-lg px-3.5"
              >
                <span>{label}</span>
                <span className="ml-1 text-xs text-muted-foreground tabular-nums">
                  ({count})
                </span>
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>

      {filteredTopics.length === 0 ? (
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="size-6" />
            </span>

            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                {topics.length === 0
                  ? "No learning topics yet"
                  : `No ${
                      activeFilter === "all"
                        ? ""
                        : TOPIC_STATUS_META[activeFilter].label.toLowerCase()
                    } topics`}
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {topics.length === 0
                  ? "Add your first topic to start organizing your subjects and tracking progress."
                  : "Try switching to another status filter or create a new topic."}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {topics.length > 0 && activeFilter !== "all" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveFilter("all")}
                  className="min-h-11 rounded-xl px-4"
                >
                  Show all topics
                </Button>
              )}
              <Button
                type="button"
                onClick={handleOpenCreate}
                className="min-h-11 rounded-xl px-4"
              >
                <Plus className="size-4" />
                <span>
                  {topics.length === 0 ? "Add your first topic" : "Add topic"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <section
          aria-label="Learning topics"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredTopics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              onEdit={handleOpenEdit}
              onDelete={setDeletingTopic}
            />
          ))}
        </section>
      )}

      <TopicFormDialog
        open={formOpen}
        sessionKey={formSessionKey}
        topic={editingTopic}
        onOpenChange={setFormOpen}
        onSave={handleSaveTopic}
      />

      <DeleteTopicDialog
        topic={deletingTopic}
        onOpenChange={(open) => {
          if (!open) setDeletingTopic(null)
        }}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  )
}
