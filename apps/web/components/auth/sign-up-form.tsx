"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { AuthBrand } from "@/components/auth/auth-brand"
import { AuthError, GoogleMark } from "@/components/auth/auth-form-ui"
import { authClient } from "@/lib/auth-client"

type AccountType = "student" | "mentor"

type SignUpFormProps = {
  googleEnabled: boolean
}

export function SignUpForm({ googleEnabled }: SignUpFormProps) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [accountType, setAccountType] = useState<AccountType>("student")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        accountType,
        callbackURL: "/dashboard",
      })

      if (signUpError) {
        setError(
          signUpError.message ??
            "Unable to create your account. Please try again."
        )
        return
      }

      router.replace("/dashboard")
      router.refresh()
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to create your account. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignUp() {
    setError("")
    setIsGoogleSubmitting(true)

    try {
      const { error: signUpError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      })

      if (signUpError) {
        setError(
          signUpError.message ??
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
    <section className="w-full max-w-lg rounded-[2rem] border border-border/80 bg-card/95 p-6 shadow-[0_32px_90px_-56px_color-mix(in_srgb,var(--brand)_38%,transparent)] backdrop-blur-xl sm:p-9">
      <div className="mb-8 text-center">
        <AuthBrand />
        <h1 className="mt-7 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Start your account
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Get started with a learning community built around you.
        </p>
      </div>

      {googleEnabled && (
        <>
          <Button
            className="h-12 w-full rounded-xl"
            disabled={isSubmitting || isGoogleSubmitting}
            onClick={handleGoogleSignUp}
            type="button"
            variant="outline"
          >
            <GoogleMark />
            {isGoogleSubmitting ? "Connecting..." : "Continue with Google"}
          </Button>

          <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>OR SIGN UP WITH EMAIL</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground">
            I want to join as a
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <AccountTypeOption
              checked={accountType === "student"}
              description="Find expert guidance"
              label="Student"
              onChange={() => setAccountType("student")}
              value="student"
            />
            <AccountTypeOption
              checked={accountType === "mentor"}
              description="Share your expertise"
              label="Tutor"
              onChange={() => setAccountType("mentor")}
              value="mentor"
            />
          </div>
        </fieldset>

        <div className="space-y-2">
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="sign-up-name"
          >
            Full name
          </label>
          <input
            autoComplete="name"
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            id="sign-up-name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            required
            value={name}
          />
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="sign-up-email"
          >
            Email address
          </label>
          <input
            autoComplete="email"
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            id="sign-up-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="sign-up-password"
          >
            Password
          </label>
          <input
            autoComplete="new-password"
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            id="sign-up-password"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          className="font-semibold text-brand transition-colors hover:text-brand/80"
          href="/sign-in"
        >
          Sign in
        </Link>
      </p>
    </section>
  )
}

function AccountTypeOption({
  checked,
  description,
  label,
  onChange,
  value,
}: {
  checked: boolean
  description: string
  label: string
  onChange: () => void
  value: AccountType
}) {
  return (
    <label
      className={`cursor-pointer rounded-xl border p-3 transition-colors ${
        checked
          ? "border-brand bg-brand/10"
          : "border-border bg-background hover:border-brand/50"
      }`}
    >
      <input
        checked={checked}
        className="sr-only"
        name="accountType"
        onChange={onChange}
        type="radio"
        value={value}
      />
      <span className="block text-sm font-semibold text-foreground">
        {label}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground">
        {description}
      </span>
    </label>
  )
}
