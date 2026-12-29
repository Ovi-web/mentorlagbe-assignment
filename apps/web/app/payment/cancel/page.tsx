import Link from "next/link"

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Checkout cancelled
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          No payment was completed. You can return to pricing whenever you are
          ready.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-primary-foreground hover:bg-brand/85"
          >
            Return to Pricing
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-5 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Go to Dashboard
          </Link>
        </div>
      </section>
    </main>
  )
}
