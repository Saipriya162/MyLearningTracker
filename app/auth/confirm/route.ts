import { NextResponse, type NextRequest } from "next/server"
import {
  exchangeAuthCode,
  parseEmailOtpType,
  sanitizeRedirectPath,
  verifyEmailOtp,
} from "@/lib/supabase/auth"

/**
 * Handles email confirmation and PKCE auth callback links from Supabase.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const tokenHash = searchParams.get("token_hash")
  const type = parseEmailOtpType(searchParams.get("type"))
  const code = searchParams.get("code")
  const nextPath = sanitizeRedirectPath(searchParams.get("next"))

  if (tokenHash && type) {
    const result = await verifyEmailOtp(type, tokenHash)
    if (!result.error) {
      return NextResponse.redirect(new URL(nextPath, request.url))
    }
  } else if (code) {
    const result = await exchangeAuthCode(code)
    if (!result.error) {
      return NextResponse.redirect(new URL(nextPath, request.url))
    }
  }

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set(
    "error",
    "This confirmation link is invalid or has expired. Please try signing in again."
  )
  return NextResponse.redirect(loginUrl)
}
