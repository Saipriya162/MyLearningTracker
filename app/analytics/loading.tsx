import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function AnalyticsLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading analytics">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-4">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-24 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-5">
          <Skeleton className="h-5 w-44 rounded-md" />
          <Skeleton className="h-4 w-56 rounded-md" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-72 w-full rounded-xl" />
        </CardContent>
      </Card>

      <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
        <CardHeader className="pb-5">
          <Skeleton className="h-5 w-36 rounded-md" />
          <Skeleton className="h-4 w-52 rounded-md" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full rounded-xl" />
        </CardContent>
      </Card>
    </div>
  )
}
