import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseEnv } from "@/lib/supabase/env"

const PUBLIC_PATHS = new Set<string>(["/login", "/signup"])
const AUTH_CALLBACK_PREFIX = "/auth/"

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname) || pathname.startsWith(AUTH_CALLBACK_PREFIX)
}

function isAuthEntryPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname)
}

function copyCookiesAndHeaders(
  source: NextResponse,
  target: NextResponse
): NextResponse {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie)
  }

  for (const [key, value] of source.headers.entries()) {
    if (
      key.toLowerCase() === "cache-control" ||
      key.toLowerCase() === "expires" ||
      key.toLowerCase() === "pragma"
    ) {
      target.headers.set(key, value)
    }
  }

  return target
}

/**
 * Refreshes the Supabase session cookie and protects all app routes.
 * Uses `getClaims()` as recommended by @supabase/ssr to validate the JWT
 * and trigger token rotation before Server Components render.
 */
export async function updateSession(request: NextRequest) {
  const { url, anonKey } = getSupabaseEnv()
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value)
        }

        supabaseResponse = NextResponse.next({ request })

        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options)
        }

        for (const [key, value] of Object.entries(headers)) {
          supabaseResponse.headers.set(key, value)
        }
      },
    },
  })

  // Do not run code between createServerClient and getClaims() so cookies stay in sync.
  const { data, error } = await supabase.auth.getClaims()
  const isAuthenticated = !error && Boolean(data?.claims)
  const { pathname, search } = request.nextUrl

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    const requestedPath = `${pathname}${search}`
    if (requestedPath && requestedPath !== "/") {
      loginUrl.searchParams.set("next", requestedPath)
    } else {
      loginUrl.searchParams.delete("next")
    }
    return copyCookiesAndHeaders(
      supabaseResponse,
      NextResponse.redirect(loginUrl)
    )
  }

  if (isAuthenticated && isAuthEntryPath(pathname)) {
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = "/"
    homeUrl.searchParams.delete("next")
    homeUrl.searchParams.delete("error")
    return copyCookiesAndHeaders(
      supabaseResponse,
      NextResponse.redirect(homeUrl)
    )
  }

  return supabaseResponse
}
