import { MOCK_TOPICS } from "@/lib/mock-data"
import { LearningWorkspace } from "@/components/learning/learning-workspace"

export default function LearningPage() {
  return <LearningWorkspace initialTopics={MOCK_TOPICS} />
}
