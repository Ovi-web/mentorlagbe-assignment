"use client"

import Link from "next/link"

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-5 text-center">
      <div>
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <p className="mt-3 text-muted-foreground">Please try again. If the problem continues, return home.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button className="h-11 rounded-xl border px-5 font-semibold" onClick={reset} type="button">Try again</button>
          <Link className="inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-primary-foreground" href="/">Back to Home</Link>
        </div>
      </div>
    </main>
  )
}
