"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
  sanitizeRedirectPath,
  signInWithPassword,
  signOutSession,
  signUpWithPassword,
} from "@/lib/supabase/auth"

export interface AuthActionState {
  error: string | null
  successMessage: string | null
  needsEmailConfirmation: boolean
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateCredentials(
  email: string,
  password: string,
  mode: "login" | "signup"
): string | null {
  if (!email) {
    return "Please enter your email address."
  }
  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address."
  }
  if (!password) {
    return "Please enter your password."
  }
  if (mode === "signup" && password.length < 6) {
    return "Password must be at least 6 characters."
  }
  return null
}

async function resolveAuthOrigin(): Promise<string | null> {
  const headerStore = await headers()
  const origin = headerStore.get("origin")
  if (origin && (origin.startsWith("http://") || origin.startsWith("https://"))) {
    return origin
  }
  return null
}

/**
 * Server Action that signs in a user with email and password.
 */
export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const nextPath = sanitizeRedirectPath(String(formData.get("next") ?? "/"))

  const validationError = validateCredentials(email, password, "login")
  if (validationError) {
    return {
      error: validationError,
      successMessage: null,
      needsEmailConfirmation: false,
    }
  }

  const result = await signInWithPassword(email, password)
  if (result.error) {
    return {
      error: result.error,
      successMessage: null,
      needsEmailConfirmation: false,
    }
  }

  redirect(nextPath)
}

/**
 * Server Action that registers a new user with email and password.
 */
export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const displayName = String(formData.get("displayName") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const nextPath = sanitizeRedirectPath(String(formData.get("next") ?? "/"))

  if (displayName.length > 0 && displayName.length < 2) {
    return {
      error: "Name must be at least 2 characters, or leave it blank.",
      successMessage: null,
      needsEmailConfirmation: false,
    }
  }

  const validationError = validateCredentials(email, password, "signup")
  if (validationError) {
    return {
      error: validationError,
      successMessage: null,
      needsEmailConfirmation: false,
    }
  }

  const origin = await resolveAuthOrigin()
  const emailRedirectTo = origin
    ? `${origin}/auth/confirm?next=${encodeURIComponent(nextPath)}`
    : undefined

  const result = await signUpWithPassword(email, password, {
    displayName: displayName || undefined,
    emailRedirectTo,
  })

  if (result.error) {
    return {
      error: result.error,
      successMessage: null,
      needsEmailConfirmation: false,
    }
  }

  if (result.needsEmailConfirmation) {
    return {
      error: null,
      successMessage:
        "Account created! Check your email inbox and click the confirmation link to sign in.",
      needsEmailConfirmation: true,
    }
  }

  redirect(nextPath)
}

/**
 * Server Action that signs the current user out and returns to `/login`.
 */
export async function logoutAction(): Promise<void> {
  await signOutSession()
  redirect("/login")
}
