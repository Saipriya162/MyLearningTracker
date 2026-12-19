import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function InsightsLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading insights">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-4 w-80 rounded-md" />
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
              <Skeleton className="h-8 w-40 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <Card
            key={item}
            className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]"
          >
            <CardHeader className="pb-4">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-56 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-11 w-36 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
