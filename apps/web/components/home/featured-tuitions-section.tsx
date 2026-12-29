"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { useAuth } from "@/hooks/use-auth"
import { isApiRecord } from "@/lib/client-api"
import type { FeaturedTuition } from "@/lib/tuition-data"

function isFeaturedTuition(value: unknown): value is FeaturedTuition {
  return (
    isApiRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.subject === "string" &&
    typeof value.classLevel === "string" &&
    typeof value.mode === "string" &&
    typeof value.location === "string" &&
    typeof value.tutorName === "string" &&
    (typeof value.monthlyFee === "number" ||
      typeof value.monthlyFee === "string" ||
      value.monthlyFee === null) &&
    typeof value.description === "string" &&
    value.approvalStatus === "approved" &&
    typeof value.createdAt === "string"
  )
}

export function FeaturedTuitionsSection() {
  const { user, loading: authLoading } = useAuth()
  const [tuitions, setTuitions] = useState<FeaturedTuition[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadTuitions() {
      setLoading(true)
      setError("")

      try {
        const response = await fetch("/api/tuitions/featured", {
          cache: "no-store",
          signal: controller.signal,
        })

        let payload: unknown
        try {
          payload = await response.json()
        } catch {
          throw new Error("Approved tuitions are temporarily unavailable.")
        }

        if (!response.ok) {
          const message =
            isApiRecord(payload) && typeof payload.message === "string"
              ? payload.message
              : isApiRecord(payload) && typeof payload.error === "string"
                ? payload.error
                : "Approved tuitions are temporarily unavailable."
          throw new Error(message)
        }

        if (
          !Array.isArray(payload) ||
          payload.length > 6 ||
          !payload.every(isFeaturedTuition)
        ) {
          throw new Error("Approved tuitions are temporarily unavailable.")
        }

        setTuitions(payload)
      } catch (caughtError) {
        if (!controller.signal.aborted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Approved tuitions are temporarily unavailable."
          )
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadTuitions()
    return () => controller.abort()
  }, [retry])

  return (
    <section
      aria-labelledby="featured-title"
      className="scroll-mt-24 px-5 py-12 sm:px-7 sm:py-14 lg:px-8"
      id="featured-tuitions"
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
            LIVE LEARNING OPPORTUNITIES
          </p>
          <h2
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            id="featured-title"
          >
            Recent Student Tuition Requests
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
            Find a learning opportunity that matches your subject and schedule.
          </p>
        </div>

        {authLoading ? (
          <p
            aria-live="polite"
            className="mt-7 rounded-xl border border-border/80 bg-card/80 px-5 py-8 text-center text-sm text-muted-foreground"
          >
            Checking your account…
          </p>
        ) : error ? (
          <div className="mt-7 flex flex-col items-center rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-8 text-center">
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
            <Button
              className="mt-4"
              onClick={() => setRetry((value) => value + 1)}
              type="button"
              variant="outline"
            >
              Try Again
            </Button>
          </div>
        ) : loading ? (
          <p
            aria-live="polite"
            className="mt-7 rounded-xl border border-border/80 bg-card/80 px-5 py-8 text-center text-sm text-muted-foreground"
          >
            Loading approved tuitions…
          </p>
        ) : tuitions.length === 0 ? (
          <div className="mt-7 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-border/80 bg-card/80 px-5 py-8 text-center">
            <BookOpen
              aria-hidden="true"
              className="size-8 text-muted-foreground"
            />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              No approved tuitions yet
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
              Check back soon to explore new learning opportunities.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {tuitions.map((tuition) => (
              <article
                className="flex min-h-[190px] flex-col rounded-xl border border-border/80 bg-card/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg"
                key={tuition.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    <Link
                      className="transition-colors hover:text-brand"
                      href={`/tuitions/${encodeURIComponent(tuition.id)}`}
                    >
                      {tuition.title}
                    </Link>
                  </h3>
                  <span className="shrink-0 rounded-full bg-brand/10 px-2 py-1 text-[10px] font-medium text-brand">
                    {tuition.subject}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {tuition.description ||
                    "A mentor is available for this tuition."}
                </p>
                <div className="mt-3 space-y-1 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                  <p>
                    {tuition.classLevel} · {tuition.mode}
                  </p>
                  <p>{tuition.location}</p>
                  <p>
                    Mentor:{" "}
                    <span className="font-medium text-foreground">
                      {tuition.tutorName}
                    </span>
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <p className="text-xs font-semibold text-brand">
                    {tuition.monthlyFee == null
                      ? "Fee not specified"
                      : `৳${tuition.monthlyFee} / month`}
                  </p>
                  <Button
                    className="h-8 rounded-lg bg-brand px-3 text-[10px] text-primary-foreground hover:bg-brand/85"
                    nativeButton={false}
                    render={
                      <Link
                        href={
                          user
                            ? `/tuitions/${encodeURIComponent(tuition.id)}`
                            : "/sign-in"
                        }
                      />
                    }
                  >
                    {user ? "View details" : "Sign in to apply"}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-center">
          <Button
            className="bg-brand text-primary-foreground shadow-lg shadow-brand/20 hover:bg-brand/85"
            nativeButton={false}
            render={<Link href="/tuitions" />}
          >
            Browse All Open Tuitions
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
