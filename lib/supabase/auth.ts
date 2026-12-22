import { io } from "next/cache"
import type { EmailOtpType } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

const VALID_EMAIL_OTP_TYPES = new Set<string>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
])

export interface AuthResult {
  error: string | null
  needsEmailConfirmation?: boolean
}

export interface AuthUserClaims {
  sub: string
  email?: string
}

/**
 * Ensures post-auth redirect targets are strictly internal relative paths
 * to prevent open-redirect vulnerabilities.
 */
export function sanitizeRedirectPath(rawPath: string | null | undefined): string {
  if (!rawPath) return "/"
  const trimmed = rawPath.trim()
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return "/"
  }
  return trimmed
}

/**
 * Checks whether a value is a supported Supabase email OTP verification type.
 */
export function parseEmailOtpType(value: string | null): EmailOtpType | null {
  if (!value || !VALID_EMAIL_OTP_TYPES.has(value)) return null
  return value as EmailOtpType
}

/**
 * Reads verified JWT claims for the current request, or returns null when signed out.
 */
export async function getCurrentAuthClaims(): Promise<AuthUserClaims | null> {
  // Supabase auth reads Date.now() internally to check JWT expiry.
  // Calling io() tells Next.js 16 Cache Components / Partial Prefetching to run
  // this check per request instead of during prerendering.
  await io()
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims?.sub) {
    return null
  }

  return {
    sub: data.claims.sub,
    email:
      typeof data.claims.email === "string" ? data.claims.email : undefined,
  }
}

/**
 * Signs in an existing user using email and password.
 */
export async function signInWithPassword(
  email: string,
  password: string
): Promise<AuthResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: error.message }
  }

  return { error: null }
}

/**
 * Registers a new user with email and password.
 * Returns `needsEmailConfirmation: true` when Supabase requires verifying the email first.
 */
export async function signUpWithPassword(
  email: string,
  password: string,
  options?: { displayName?: string; emailRedirectTo?: string }
): Promise<AuthResult> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: options?.emailRedirectTo,
      data: options?.displayName
        ? { display_name: options.displayName }
        : undefined,
    },
  })

  if (error) {
    return { error: error.message }
  }

  return {
    error: null,
    needsEmailConfirmation: !data.session,
  }
}

/**
 * Signs out the current user and clears auth cookies.
 */
export async function signOutSession(): Promise<AuthResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: error.message }
  }

  return { error: null }
}

/**
 * Verifies an email confirmation OTP token hash from a Supabase email link.
 */
export async function verifyEmailOtp(
  type: EmailOtpType,
  tokenHash: string
): Promise<AuthResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  })

  if (error) {
    return { error: error.message }
  }

  return { error: null }
}

/**
 * Exchanges a PKCE authorization code from a Supabase auth redirect for a session.
 */
export async function exchangeAuthCode(code: string): Promise<AuthResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return { error: error.message }
  }

  return { error: null }
}
