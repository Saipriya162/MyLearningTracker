import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function LearningLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading topics">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-44 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <Skeleton className="h-11 w-32 rounded-xl" />
      </div>

      <Skeleton className="h-12 w-full max-w-xl rounded-xl" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-40 rounded-md" />
                  <Skeleton className="h-4 w-28 rounded-md" />
                </div>
                <Skeleton className="size-19 shrink-0 rounded-full" />
              </div>
            </CardHeader>
            <CardContent className="flex justify-end gap-2 border-t border-border/60 pt-4">
              <Skeleton className="h-11 w-20 rounded-xl" />
              <Skeleton className="h-11 w-24 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
