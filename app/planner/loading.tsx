import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function PlannerLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading planner">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-44 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <Skeleton className="h-11 w-32 rounded-xl" />
      </div>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-11 w-44 rounded-xl" />
          </div>
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <Skeleton key={day} className="h-16 rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-8">
          <CardHeader className="pb-5">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-4 w-44 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <Skeleton key={row} className="h-16 w-full rounded-xl" />
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-4">
          <CardHeader className="pb-5">
            <Skeleton className="h-5 w-32 rounded-md" />
            <Skeleton className="h-4 w-28 rounded-md" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Skeleton className="size-34 rounded-full" />
            <div className="grid w-full grid-cols-2 gap-3">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
