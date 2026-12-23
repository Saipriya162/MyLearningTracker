import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getLearningPathsAndSteps } from "@/lib/data/paths"
import PathsLoading from "@/app/paths/loading"
import { PathsWorkspace } from "@/components/paths/paths-workspace"

async function PathsDataLoader() {
  const result = await getLearningPathsAndSteps()

  if (result.code === "unauthenticated") {
    redirect("/login?next=/paths")
  }

  return (
    <PathsWorkspace
      initialPaths={result.data?.paths ?? []}
      initialSteps={result.data?.steps ?? []}
      initialError={result.error}
    />
  )
}

export default function PathsPage() {
  return (
    <Suspense fallback={<PathsLoading />}>
      <PathsDataLoader />
    </Suspense>
  )
}
