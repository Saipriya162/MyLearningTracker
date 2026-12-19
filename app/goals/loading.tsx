import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function GoalsLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading goals">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56 rounded-lg" />
          <Skeleton className="h-4 w-80 rounded-md" />
        </div>
        <Skeleton className="h-11 w-36 rounded-xl" />
      </div>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-18 w-64 rounded-xl" />
            <Skeleton className="h-14 w-36 rounded-xl" />
          </div>
          <Skeleton className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[1, 2].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-4">
              <Skeleton className="h-5 w-44 rounded-md" />
              <Skeleton className="h-4 w-36 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-36 w-full rounded-xl" />
              <Skeleton className="h-2 w-full rounded-full" />
              <Skeleton className="h-11 w-64 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
