"use client"

import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CircleAlert,
  GraduationCap,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { backendRequest, isApiRecord } from "@/lib/client-api"
import {
  CLASS_LEVEL_OPTIONS,
  MODE_OPTIONS,
  SUBJECT_OPTIONS,
} from "@/lib/tuition-options"

type Tuition = {
  id: string
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  tutorName: string
  monthlyFee: number | string | null
  description: string
}

type StudentActions = {
  userId: string
  savedRecords: Map<string, string>
  appliedIds: Set<string>
}

const EMPTY_SAVED_RECORDS = new Map<string, string>()
const EMPTY_APPLIED_IDS = new Set<string>()

type TuitionBrowserProps = {
  initialQuery: string
  initialSubject: string
}

function isTuition(value: unknown): value is Tuition {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "subject" in value &&
    typeof value.subject === "string" &&
    "classLevel" in value &&
    typeof value.classLevel === "string" &&
    "mode" in value &&
    typeof value.mode === "string" &&
    "location" in value &&
    typeof value.location === "string" &&
    "tutorName" in value &&
    typeof value.tutorName === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "monthlyFee" in value &&
    (typeof value.monthlyFee === "number" ||
      typeof value.monthlyFee === "string" ||
      value.monthlyFee === null)
  )
}

function normalize(value: string) {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "")
}

export default function TuitionBrowser({
  initialQuery,
  initialSubject,
}: TuitionBrowserProps) {
  const { user, loading: authLoading } = useAuth()
  const [tuitions, setTuitions] = React.useState<Tuition[]>([])
  const [searchText, setSearchText] = React.useState(initialQuery)
  const [query, setQuery] = React.useState(initialQuery)
  const [subject, setSubject] = React.useState(initialSubject)
  const [classLevel, setClassLevel] = React.useState("")
  const [mode, setMode] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [retry, setRetry] = React.useState(0)
  const [loadedAudience, setLoadedAudience] = React.useState<string | null>(
    null
  )
  const [studentActions, setStudentActions] = React.useState<StudentActions>({
    userId: "",
    savedRecords: EMPTY_SAVED_RECORDS,
    appliedIds: EMPTY_APPLIED_IDS,
  })
  const [busyAction, setBusyAction] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState("")
  const studentId = user?.role === "student" ? user.id : null
  const listingAudience = user?.id ?? "guest"
  const savedRecords =
    studentActions.userId === studentId
      ? studentActions.savedRecords
      : EMPTY_SAVED_RECORDS
  const appliedIds =
    studentActions.userId === studentId
      ? studentActions.appliedIds
      : EMPTY_APPLIED_IDS

  React.useEffect(() => {
    if (authLoading) return

    let active = true

    async function loadTuitions() {
      setLoading(true)
      setError("")

      try {
        const response = await fetch(
          user ? "/api/tuitions" : "/api/tuitions/featured",
          { cache: "no-store" }
        )
        const result: unknown = await response.json()

        if (!response.ok) {
          const message =
            typeof result === "object" &&
            result !== null &&
            "message" in result &&
            typeof result.message === "string"
              ? result.message
              : typeof result === "object" &&
                  result !== null &&
                  "error" in result &&
                  typeof result.error === "string"
                ? result.error
                : "Unable to load tuition listings. Please try again."
          throw new Error(message)
        }

        if (!Array.isArray(result) || !result.every(isTuition)) {
          throw new Error("The tuition listings response was not valid.")
        }

        if (active) {
          setTuitions(result)
          setLoadedAudience(listingAudience)
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load tuition listings. Please try again."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadTuitions()
    return () => {
      active = false
    }
  }, [authLoading, listingAudience, retry, user])

  React.useEffect(() => {
    if (authLoading || !studentId) return

    const currentStudentId = studentId
    const controller = new AbortController()

    async function loadStudentActions() {
      try {
        const [savedPayload, applicationsPayload] = await Promise.all([
          backendRequest("saved-tuitions/student/my", {
            signal: controller.signal,
          }),
          backendRequest("applications/student/my", {
            signal: controller.signal,
          }),
        ])

        if (
          !Array.isArray(savedPayload) ||
          !Array.isArray(applicationsPayload)
        ) {
          throw new Error("Could not load your saved and applied tuitions.")
        }

        const saved = new Map<string, string>()
        for (const record of savedPayload) {
          if (
            isApiRecord(record) &&
            typeof record.id === "string" &&
            isApiRecord(record.tuition) &&
            typeof record.tuition.id === "string"
          ) {
            saved.set(record.tuition.id, record.id)
          }
        }

        const applied = new Set<string>()
        for (const application of applicationsPayload) {
          if (
            isApiRecord(application) &&
            typeof application.tuitionId === "string"
          ) {
            applied.add(application.tuitionId)
          }
        }

        setStudentActions({
          userId: currentStudentId,
          savedRecords: saved,
          appliedIds: applied,
        })
        setActionError("")
      } catch (cause) {
        if (!controller.signal.aborted) {
          setActionError(
            cause instanceof Error
              ? cause.message
              : "Could not load your saved and applied tuitions."
          )
        }
      }
    }

    void loadStudentActions()
    return () => controller.abort()
  }, [authLoading, studentId])

  const selectedSubject =
    SUBJECT_OPTIONS.find((value) => normalize(value) === normalize(subject)) ??
    ""

  const filteredTuitions = React.useMemo(() => {
    const term = query.trim().toLocaleLowerCase()

    return tuitions.filter((tuition) => {
      const matchesQuery =
        !term ||
        [
          tuition.title,
          tuition.tutorName,
          tuition.subject,
          tuition.classLevel,
          tuition.mode,
          tuition.location,
          tuition.description,
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(term)

      return (
        matchesQuery &&
        (!selectedSubject ||
          normalize(tuition.subject) === normalize(selectedSubject)) &&
        (!classLevel ||
          normalize(tuition.classLevel) === normalize(classLevel)) &&
        (!mode || normalize(tuition.mode) === normalize(mode))
      )
    })
  }, [classLevel, mode, query, selectedSubject, tuitions])

  function resetFilters() {
    setSearchText("")
    setQuery("")
    setSubject("")
    setClassLevel("")
    setMode("")
    window.history.replaceState(null, "", "/tuitions")
  }

  async function toggleSaved(tuitionId: string) {
    if (busyAction || user?.role !== "student") return

    const savedRecordId = savedRecords.get(tuitionId)
    setBusyAction(`saved:${tuitionId}`)
    setActionError("")
    try {
      if (savedRecordId) {
        await backendRequest(
          `saved-tuitions/${encodeURIComponent(savedRecordId)}`,
          {
            method: "DELETE",
          }
        )
        setStudentActions((current) => {
          const next = new Map(
            current.userId === user.id ? current.savedRecords : []
          )
          next.delete(tuitionId)
          return {
            userId: user.id,
            savedRecords: next,
            appliedIds:
              current.userId === user.id
                ? current.appliedIds
                : EMPTY_APPLIED_IDS,
          }
        })
      } else {
        const result = await backendRequest("saved-tuitions", {
          method: "POST",
          body: JSON.stringify({ tuitionId }),
        })
        if (!isApiRecord(result) || typeof result.id !== "string") {
          throw new Error("The save request returned an invalid response.")
        }
        const savedRecordId = result.id
        setStudentActions((current) => ({
          userId: user.id,
          savedRecords: new Map(
            current.userId === user.id ? current.savedRecords : []
          ).set(tuitionId, savedRecordId),
          appliedIds:
            current.userId === user.id ? current.appliedIds : EMPTY_APPLIED_IDS,
        }))
      }
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not update saved tuitions."
      )
    } finally {
      setBusyAction(null)
    }
  }

  async function applyToTuition(tuitionId: string) {
    if (busyAction || user?.role !== "student") return

    setBusyAction(`applied:${tuitionId}`)
    setActionError("")
    try {
      await backendRequest("applications", {
        method: "POST",
        body: JSON.stringify({ tuitionId }),
      })
      setStudentActions((current) => ({
        userId: user.id,
        savedRecords:
          current.userId === user.id
            ? current.savedRecords
            : EMPTY_SAVED_RECORDS,
        appliedIds: new Set(
          current.userId === user.id ? current.appliedIds : []
        ).add(tuitionId),
      }))
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not submit your application."
      )
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16">
        <header className="relative mb-9 overflow-hidden rounded-[2rem] border border-brand/20 bg-gradient-to-br from-brand/12 via-card/90 to-card px-6 py-8 shadow-[0_30px_90px_-64px_color-mix(in_srgb,var(--brand)_48%,transparent)] sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-8 size-72 rounded-full bg-brand/10 blur-3xl"
          />
          <span className="relative inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand uppercase">
            Tuition Marketplace
          </span>
          <h1 className="relative mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Browse All Tuitions
          </h1>
          <p className="relative mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Explore vetted tuition posts and mentorship batches. Filter by
            academic subject, grade level, and online or in-person delivery.
          </p>
        </header>

        <section
          aria-label="Search and filter tuitions"
          className="rounded-3xl border border-border/80 bg-card/90 p-4 shadow-xl shadow-brand/5 sm:p-6"
        >
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              setQuery(searchText.trim())
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search tuitions</span>
              <Search
                aria-hidden
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search tuitions by title, tutor, or keyword..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 text-sm text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
              />
            </label>
            <Button
              type="submit"
              className="h-10 rounded-xl bg-teal-600 px-5 text-white hover:bg-teal-700"
            >
              <Search className="size-4" />
              Search
            </Button>
          </form>

          <div className="my-3 border-t border-slate-100" />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              id="tuition-subject"
              label="Subject"
              value={selectedSubject}
              onChange={setSubject}
              options={SUBJECT_OPTIONS}
              placeholder="All Subjects"
            />
            <FilterSelect
              id="tuition-level"
              label="Class Level"
              value={classLevel}
              onChange={setClassLevel}
              options={CLASS_LEVEL_OPTIONS}
              placeholder="All Levels"
            />
            <FilterSelect
              id="tuition-mode"
              label="Mode"
              value={mode}
              onChange={setMode}
              options={MODE_OPTIONS}
              placeholder="All Modes"
            />
            <div className="flex flex-col justify-end">
              <span className="mb-1.5 text-xs font-medium text-slate-500">
                &nbsp;
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-10 rounded-xl border-slate-200 text-slate-700"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            </div>
          </div>
        </section>

        {!authLoading && loadedAudience === listingAudience ? (
          <div
            className="mt-7 mb-6 inline-flex rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs text-muted-foreground"
            aria-live="polite"
            aria-atomic="true"
          >
            Showing {loading ? "…" : filteredTuitions.length} of{" "}
            {loading ? "…" : tuitions.length} tuitions
          </div>
        ) : null}

        {!authLoading && user?.role === "student" && actionError ? (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {actionError}
          </p>
        ) : null}

        {authLoading ? (
          <div
            className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70"
            aria-label="Checking sign-in status"
          >
            <Loader2 className="size-6 animate-spin text-teal-600" />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white px-5 text-center">
            <CircleAlert className="size-8 text-rose-500" />
            <p role="alert" className="mt-3 max-w-md text-sm text-rose-700">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : loading || loadedAudience !== listingAudience ? (
          <div
            className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70"
            aria-label="Loading tuitions"
          >
            <Loader2 className="size-6 animate-spin text-teal-600" />
          </div>
        ) : filteredTuitions.length === 0 ? (
          <div className="flex min-h-[272px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 text-center">
            <BookOpen className="size-9 text-slate-400" />
            <h2 className="mt-3 text-sm font-semibold text-slate-900">
              No tuitions found matching your criteria
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
              Try adjusting your search terms, removing specific filters, or
              clearing your current filter selection.
            </p>
            <Button
              type="button"
              onClick={resetFilters}
              className="mt-4 h-9 rounded-xl bg-teal-600 px-4 text-xs text-white hover:bg-teal-700"
            >
              <RotateCcw className="size-3.5" />
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredTuitions.map((tuition) => (
              <article
                key={tuition.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-52px_rgba(167,139,250,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-xl hover:shadow-brand/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold text-slate-900">
                    {tuition.title}
                  </h2>
                  <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700">
                    {tuition.subject}
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                  {tuition.description ||
                    "A tutor is available for this tuition."}
                </p>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="size-4 text-teal-600" />
                    {tuition.classLevel} · {tuition.mode}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-teal-600" />
                    {tuition.location}
                  </p>
                  <p>
                    Tutor:{" "}
                    <span className="font-medium text-slate-800">
                      {tuition.tutorName}
                    </span>
                  </p>
                </div>
                <p className="mt-4 text-sm font-semibold text-teal-700">
                  {tuition.monthlyFee == null
                    ? "Fee not specified"
                    : `৳${tuition.monthlyFee} / month`}
                </p>
                {user?.role === "student" ? (
                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void toggleSaved(tuition.id)}
                      disabled={busyAction !== null}
                      className="h-9 flex-1 rounded-lg border-slate-200 text-xs"
                    >
                      {savedRecords.has(tuition.id) ? (
                        <BookmarkCheck className="size-4 text-teal-600" />
                      ) : (
                        <Bookmark className="size-4" />
                      )}
                      {busyAction === `saved:${tuition.id}`
                        ? "Saving..."
                        : savedRecords.has(tuition.id)
                          ? "Saved"
                          : "Save"}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => void applyToTuition(tuition.id)}
                      disabled={
                        busyAction !== null || appliedIds.has(tuition.id)
                      }
                      className="h-9 flex-1 rounded-lg bg-teal-600 text-xs text-white hover:bg-teal-700"
                    >
                      {appliedIds.has(tuition.id) ? (
                        <>
                          <Check className="size-4" />
                          Applied
                        </>
                      ) : busyAction === `applied:${tuition.id}` ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Applying...
                        </>
                      ) : (
                        "Apply Now"
                      )}
                    </Button>
                  </div>
                ) : !user ? (
                  <Button
                    className="mt-4 h-9 w-full rounded-lg bg-teal-600 text-xs text-white hover:bg-teal-700"
                    render={<Link href="/sign-in" />}
                  >
                    Sign in to apply
                  </Button>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
}) {
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 transition outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}
