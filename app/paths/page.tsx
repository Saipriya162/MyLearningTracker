import { MOCK_LEARNING_PATHS, MOCK_PATH_STEPS } from "@/lib/mock-data"
import { PathsWorkspace } from "@/components/paths/paths-workspace"

export default function PathsPage() {
  return (
    <PathsWorkspace
      initialPaths={MOCK_LEARNING_PATHS}
      initialSteps={MOCK_PATH_STEPS}
    />
  )
}
