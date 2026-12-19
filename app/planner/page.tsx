import { MOCK_PLANNER_TASKS, MOCK_TOPICS } from "@/lib/mock-data"
import { PlannerWorkspace } from "@/components/planner/planner-workspace"

export default function PlannerPage() {
  return (
    <PlannerWorkspace
      initialTasks={MOCK_PLANNER_TASKS}
      topics={MOCK_TOPICS}
    />
  )
}
