"use client"

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { useAuth } from "@/hooks/use-auth"
import { backendRequest, isApiRecord } from "@/lib/client-api"
import { verifyPaymentSession } from "@/lib/payments"

export default function PaymentSuccess({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const { refresh } = useAuth()
  const [status, setStatus] = React.useState<"loading" | "success" | "error">(
    sessionId ? "loading" : "error"
  )
  const [message, setMessage] = React.useState(
    sessionId ? "" : "The checkout session id is missing."
  )
  const [plan, setPlan] = React.useState<"free" | "pro" | null>(null)

  React.useEffect(() => {
    let active = true

    async function verifyPayment() {
      if (!sessionId) return

      try {
        await verifyPaymentSession(sessionId)
        const user = await backendRequest("users/me")
        if (!isApiRecord(user) || user.plan !== "pro") {
          throw new Error(
            "Payment was verified, but your Pro plan could not be confirmed."
          )
        }
        await refresh()
        if (active) {
          setPlan("pro")
          setMessage("Your payment was verified and your Pro plan is active.")
          setStatus("success")
          router.refresh()
        }
      } catch (cause) {
        if (active) {
          setMessage(
            cause instanceof Error
              ? cause.message
              : "The payment could not be verified."
          )
          setStatus("error")
        }
      }
    }

    void verifyPayment()
    return () => {
      active = false
    }
  }, [refresh, router, sessionId])

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {status === "loading" ? (
          <Loader2 className="mx-auto size-10 animate-spin text-teal-600" />
        ) : status === "success" ? (
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        ) : (
          <AlertCircle className="mx-auto size-10 text-rose-600" />
        )}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">
          {status === "loading"
            ? "Verifying payment..."
            : status === "success"
              ? "Payment successful"
              : "Payment verification failed"}
        </h1>
        {message ? (
          <p
            role={status === "error" ? "alert" : "status"}
            className="mt-2 text-sm leading-6 text-slate-600"
          >
            {message}
          </p>
        ) : null}
        {status === "success" && plan === "pro" ? (
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold tracking-wide text-brand ring-1 ring-brand/20">
            <CheckCircle2 aria-hidden className="size-3.5" />
            PRO PLAN ACTIVE
          </span>
        ) : null}
        {status !== "loading" ? (
          <Link
            href="/dashboard"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Go to Dashboard
          </Link>
        ) : null}
      </section>
    </main>
  )
}
