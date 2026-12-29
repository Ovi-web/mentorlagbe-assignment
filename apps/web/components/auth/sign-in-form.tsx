"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { AuthBrand } from "@/components/auth/auth-brand"
import { AuthError, GoogleMark } from "@/components/auth/auth-form-ui"
import { authClient } from "@/lib/auth-client"

type SignInFormProps = {
  googleEnabled: boolean
}

export function SignInForm({ googleEnabled }: SignInFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/dashboard",
      })

      if (signInError) {
        setError(signInError.message ?? "Unable to sign in. Please try again.")
        return
      }

      router.replace("/dashboard")
      router.refresh()
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to sign in. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setError("")
    setIsGoogleSubmitting(true)

    try {
      const { error: signInError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      })

      if (signInError) {
        setError(
          signInError.message ??
            "Unable to continue with Google. Please try again."
        )
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to continue with Google. Please try again."
      )
    } finally {
      setIsGoogleSubmitting(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-[2rem] border border-border/80 bg-card/95 p-6 shadow-[0_32px_90px_-56px_color-mix(in_srgb,var(--brand)_38%,transparent)] backdrop-blur-xl sm:p-9">
      <div className="mb-8 text-center">
        <AuthBrand />
        <h1 className="mt-7 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Good to see you again
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to continue learning with MentorLagbe.
        </p>
      </div>

      {googleEnabled && (
        <>
          <Button
            className="h-12 w-full rounded-xl"
            disabled={isSubmitting || isGoogleSubmitting}
            onClick={handleGoogleSignIn}
            type="button"
            variant="outline"
          >
            <GoogleMark />
            {isGoogleSubmitting ? "Connecting..." : "Continue with Google"}
          </Button>

          <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>OR CONTINUE WITH EMAIL</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="sign-in-email"
          >
            Email address
          </label>
          <input
            autoComplete="email"
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            id="sign-in-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              className="text-sm font-medium text-foreground"
              htmlFor="sign-in-password"
            >
              Password
            </label>
          </div>
          <input
            autoComplete="current-password"
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            id="sign-in-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
            type="password"
            value={password}
          />
        </div>

        {error && <AuthError message={error} />}

        <Button
          className="h-12 w-full rounded-xl"
          disabled={isSubmitting || isGoogleSubmitting}
          type="submit"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        New to MentorLagbe?{" "}
        <Link
          className="font-semibold text-brand transition-colors hover:text-brand/80"
          href="/sign-up"
        >
          Create an account
        </Link>
      </p>
    </section>
  )
}
