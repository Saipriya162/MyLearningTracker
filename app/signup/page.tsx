import { Suspense } from "react"
import type { Metadata } from "next"
import { sanitizeRedirectPath } from "@/lib/supabase/auth"
import { AuthForm } from "@/components/auth/auth-form"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Create account · My Learning Tracker",
}

async function SignupContent({
  searchParams,
}: {
  searchParams: PageProps<"/signup">["searchParams"]
}) {
  const params = await searchParams
  const rawNext = typeof params.next === "string" ? params.next : undefined
  const rawError = typeof params.error === "string" ? params.error : null

  return (
    <AuthForm
      mode="signup"
      nextPath={sanitizeRedirectPath(rawNext)}
      initialError={rawError}
    />
  )
}

function AuthFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-5 w-44 rounded-md" />
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    </div>
  )
}

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  )
}
