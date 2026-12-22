import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getTopics } from "@/lib/data/topics"
import LearningLoading from "@/app/learning/loading"
import { LearningWorkspace } from "@/components/learning/learning-workspace"

async function LearningDataLoader() {
  const result = await getTopics()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/learning")
  }

  return (
    <LearningWorkspace
      initialTopics={result.data ?? []}
      initialError={result.error}
    />
  )
}

export default function LearningPage() {
  return (
    <Suspense fallback={<LearningLoading />}>
      <LearningDataLoader />
    </Suspense>
  )
}
