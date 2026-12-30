"use client"

import { ArrowRight, Loader2 } from "lucide-react"
import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { BackendRequestError } from "@/lib/client-api"
import { createCheckoutSession } from "@/lib/payments"
import { cn } from "@/lib/utils"

export default function ProUpgradeButton({
  role,
  plan,
  label = "Upgrade to Pro",
  className,
}: {
  role: "student" | "tutor"
  plan: "free" | "pro"
  label?: string
  className?: string
}) {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [authReady, setAuthReady] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    if (!authLoading) setAuthReady(true)
  }, [authLoading])

  async function upgrade() {
    if (!authReady || authLoading || loading) return
    if (!user) {
      router.push("/sign-in")
      return
    }
    if (user.role !== role) {
      setError("Sign in with the correct account to start checkout.")
      return
    }
    if (user.plan === "pro") return

    setLoading(true)
    setError("")
    try {
      const checkout = await createCheckoutSession()
      window.location.assign(checkout.url)
    } catch (cause) {
      if (cause instanceof BackendRequestError && cause.status === 401) {
        router.push("/sign-in")
        return
      }
      setError(
        cause instanceof Error ? cause.message : "Could not start checkout."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void upgrade()}
        disabled={!authReady || authLoading || loading || plan === "pro"}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-brand/85 focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
          className
        )}
      >
        {loading ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : null}
        {!authReady || authLoading
          ? "Checking account..."
          : loading
            ? "Opening checkout..."
            : plan === "pro"
              ? "Pro plan active"
              : label}
        {!loading && plan !== "pro" ? (
          <ArrowRight aria-hidden className="size-4" />
        ) : null}
      </button>
      {error ? (
        <p role="alert" className="text-xs leading-5 text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}
