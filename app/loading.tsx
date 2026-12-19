import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function OverviewLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading overview">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <Skeleton className="h-11 w-32 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-5">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-4 w-44 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-7">
          <CardHeader className="pb-5">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-4 w-52 rounded-md" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-60 w-full rounded-xl" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px] lg:col-span-5">
          <CardHeader className="pb-5">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <Skeleton key={row} className="h-14 w-full rounded-xl" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
