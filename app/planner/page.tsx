import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getPlannerTasks } from "@/lib/data/planner"
import { getTopics } from "@/lib/data/topics"
import PlannerLoading from "@/app/planner/loading"
import { PlannerWorkspace } from "@/components/planner/planner-workspace"

async function PlannerDataLoader() {
  const [tasksResult, topicsResult] = await Promise.all([
    getPlannerTasks(),
    getTopics(),
  ])

  if (
    tasksResult.code === "unauthenticated" ||
    topicsResult.code === "unauthenticated"
  ) {
    redirect("/login?next=/planner")
  }

  return (
    <PlannerWorkspace
      initialTasks={tasksResult.data ?? []}
      topics={topicsResult.data ?? []}
      initialError={tasksResult.error}
    />
  )
}

export default function PlannerPage() {
  return (
    <Suspense fallback={<PlannerLoading />}>
      <PlannerDataLoader />
    </Suspense>
  )
}
