import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function AchievementsLoading() {
  return (
    <div
      className="space-y-8"
      aria-busy="true"
      aria-label="Loading achievements"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-44 rounded-lg" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-12 w-72 rounded-xl" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-4">
              <Skeleton className="size-12 rounded-2xl" />
              <Skeleton className="mt-3 h-5 w-36 rounded-md" />
              <Skeleton className="h-4 w-52 rounded-md" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-28 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
