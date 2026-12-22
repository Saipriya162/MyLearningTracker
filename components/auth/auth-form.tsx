"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  LogIn,
  UserPlus,
} from "lucide-react"
import {
  loginAction,
  signupAction,
  type AuthActionState,
} from "@/app/auth/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface AuthFormProps {
  mode: "login" | "signup"
  nextPath?: string
  initialError?: string | null
}

const INITIAL_AUTH_STATE: AuthActionState = {
  error: null,
  successMessage: null,
  needsEmailConfirmation: false,
}

/**
 * Reusable email-first authentication form for login and signup pages.
 */
export function AuthForm({
  mode,
  nextPath = "/",
  initialError = null,
}: AuthFormProps) {
  const isSignup = mode === "signup"
  const action = isSignup ? signupAction : loginAction

  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_AUTH_STATE
  )
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")

  const errorMessage = state.error ?? initialError
  const alternateHref = isSignup
    ? nextPath !== "/"
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login"
    : nextPath !== "/"
      ? `/signup?next=${encodeURIComponent(nextPath)}`
      : "/signup"

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
            <GraduationCap className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
              My Learning Tracker
            </p>
            <p className="text-sm text-muted-foreground">
              Plan learning, stay consistent, and grow your companion.
            </p>
          </div>
        </div>

        <Card className="rounded-2xl p-6 shadow-sm [--card-spacing:0px]">
          <CardHeader className="pb-5">
            <CardTitle className="text-xl font-semibold tracking-tight">
              {isSignup ? "Create your account" : "Welcome back"}
            </CardTitle>
            <CardDescription>
              {isSignup
                ? "Sign up with your email to save your progress."
                : "Sign in with your email and password to continue."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs leading-relaxed text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {state.successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-3 text-xs leading-relaxed text-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{state.successMessage}</span>
              </div>
            )}

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="next" value={nextPath} />

              {isSignup && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-display-name"
                    className="block text-sm font-medium text-foreground"
                  >
                    Display name{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <Input
                    id="auth-display-name"
                    name="displayName"
                    type="text"
                    autoComplete="name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="Alex Rivera"
                    disabled={isPending || state.needsEmailConfirmation}
                    className="h-11 rounded-xl"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-foreground"
                >
                  Email
                </label>
                <Input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  disabled={isPending || state.needsEmailConfirmation}
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-foreground"
                >
                  Password
                </label>
                <Input
                  id="auth-password"
                  name="password"
                  type="password"
                  required
                  minLength={isSignup ? 6 : undefined}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    isSignup ? "At least 6 characters" : "Enter your password"
                  }
                  disabled={isPending || state.needsEmailConfirmation}
                  className="h-11 rounded-xl"
                />
              </div>

              <Button
                type="submit"
                disabled={isPending || state.needsEmailConfirmation}
                className="min-h-11 w-full gap-2 rounded-xl"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>{isSignup ? "Creating account..." : "Signing in..."}</span>
                  </>
                ) : isSignup ? (
                  <>
                    <UserPlus className="size-4" />
                    <span>Create account</span>
                  </>
                ) : (
                  <>
                    <LogIn className="size-4" />
                    <span>Sign in</span>
                  </>
                )}
              </Button>
            </form>

            <p className="border-t border-border/70 pt-4 text-center text-sm text-muted-foreground">
              {isSignup ? "Already have an account? " : "New to My Learning Tracker? "}
              <Link
                href={alternateHref}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
