"use client"

import {
  ArrowRight,
  BookOpen,
  FileText,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { useStudentApplications } from "@/hooks/use-student-applications"
import { useStudentSavedTuitions } from "@/hooks/use-student-saved-tuitions"

type StudentSection = "overview" | "my-applications" | "saved-tuitions"

function formatFee(value: number | string | null) {
  if (value === null || value === "") return "Fee not specified"
  const amount = Number(value)
  return Number.isFinite(amount)
    ? `৳${new Intl.NumberFormat("en-BD").format(amount)} / month`
    : `${value} / month`
}

function formatDate(value: string | null) {
  if (!value) return "Date not available"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Date not available"
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(date)
}

function ErrorNotice({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 font-semibold"
      >
        <RefreshCw aria-hidden className="size-4" />
        Retry
      </button>
    </div>
  )
}

function ApplicationsSection() {
  const { applications, loading, error, retry } = useStudentApplications()
  if (error) return <ErrorNotice message={error} onRetry={retry} />
  if (loading) {
    return (
      <div
        aria-label="Loading applications"
        className="h-28 animate-pulse rounded-2xl bg-slate-200"
      />
    )
  }
  if (!applications.length) {
    return (
      <EmptyState
        icon="applications"
        title="No applications yet"
        description="Explore available tuitions and apply to the ones that fit you."
        href="/tuitions"
        action="Browse tuitions"
      />
    )
  }
  return (
    <div className="space-y-3">
      {applications.map((application) => (
        <article
          key={application.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-slate-900">
              {application.tuition.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {application.tuition.subject} · Tutor:{" "}
              {application.tuition.tutor.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Applied {formatDate(application.appliedAt)} ·{" "}
              {formatFee(application.tuition.monthlyFee)}
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 capitalize">
            {application.status}
          </span>
        </article>
      ))}
    </div>
  )
}

function SavedTuitionsSection() {
  const { savedTuitions, loading, error, retry } = useStudentSavedTuitions()
  if (error) return <ErrorNotice message={error} onRetry={retry} />
  if (loading) {
    return (
      <div
        aria-label="Loading saved tuitions"
        className="h-28 animate-pulse rounded-2xl bg-slate-200"
      />
    )
  }
  if (!savedTuitions.length) {
    return (
      <EmptyState
        icon="saved"
        title="No saved tuitions"
        description="Save interesting tuition listings to find them here later."
        href="/tuitions"
        action="Browse tuitions"
      />
    )
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {savedTuitions.map(({ id, savedAt, tuition }) => (
        <article
          key={id}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <p className="text-xs font-medium text-teal-700">{tuition.subject}</p>
          <h2 className="mt-2 font-semibold text-slate-900">{tuition.title}</h2>
          <p className="mt-1 text-sm text-slate-600">
            Tutor: {tuition.tutorName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Saved {formatDate(savedAt)} · {formatFee(tuition.monthlyFee)}
          </p>
          <Link
            href={`/tuitions/${encodeURIComponent(tuition.id)}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View tuition <ArrowRight aria-hidden className="size-4" />
          </Link>
        </article>
      ))}
    </div>
  )
}

function OverviewSection() {
  const applications = useStudentApplications()
  const saved = useStudentSavedTuitions()
  const error = applications.error || saved.error

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-brand/25 bg-gradient-to-br from-brand/15 via-card to-card px-6 py-7 shadow-[0_30px_90px_-64px_color-mix(in_srgb,var(--brand)_50%,transparent)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-10 size-72 rounded-full bg-brand/10 blur-3xl"
        />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Your learning workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
            Student Overview
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Track your applications and saved tuition opportunities.
          </p>
        </div>
        <Link
          href="/tuitions"
          className="relative mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-brand/20 transition hover:bg-brand/85 sm:mt-0"
        >
          Find a tuition <ArrowRight aria-hidden className="size-4" />
        </Link>
      </header>
      {error ? (
        <ErrorNotice
          message={error}
          onRetry={() => {
            if (applications.error) applications.retry()
            if (saved.error) saved.retry()
          }}
        />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryCard
          title="My Applications"
          count={applications.applications.length}
          href="/dashboard/students/my-applications"
          icon={<FileText aria-hidden className="size-5" />}
          loading={applications.loading}
        />
        <SummaryCard
          title="Saved Tuitions"
          count={saved.savedTuitions.length}
          href="/dashboard/students/saved-tuitions"
          icon={<BookOpen aria-hidden className="size-5" />}
          loading={saved.loading}
        />
      </div>
      <section aria-label="Quick access" className="pt-2">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">Quick access</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick up where you left off or explore your next learning option.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              title: "Browse tuitions",
              description: "Explore current tutoring opportunities.",
              href: "/tuitions",
              icon: Search,
            },
            {
              title: "Review applications",
              description: "Check updates on your applications.",
              href: "/dashboard/students/my-applications",
              icon: FileText,
            },
            {
              title: "Update profile",
              description: "Keep your account details up to date.",
              href: "/dashboard/profile",
              icon: UserRound,
            },
          ].map(({ title, description, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card/80 p-4 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand/[0.04] hover:shadow-lg hover:shadow-brand/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">
                  {title}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {description}
                </span>
              </span>
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-1"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function SummaryCard({
  title,
  count,
  href,
  icon,
  loading,
}: {
  title: string
  count: number
  href: string
  icon: ReactNode
  loading: boolean
}) {
  return (
    <Link
      href={href}
      className="rounded-3xl border border-border bg-white p-5 transition hover:border-brand/40 hover:shadow-xl hover:shadow-brand/5"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
        {icon}
      </span>
      <p className="mt-4 text-sm font-medium text-slate-600">{title}</p>
      <p className="mt-1 text-2xl font-bold text-slate-950">
        {loading ? "—" : count}
      </p>
    </Link>
  )
}

function EmptyState({
  icon,
  title,
  description,
  href,
  action,
}: {
  icon: "applications" | "saved"
  title: string
  description: string
  href: string
  action: string
}) {
  const Icon = icon === "applications" ? FileText : BookOpen
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <Icon aria-hidden className="mx-auto size-8 text-slate-400" />
      <h2 className="mt-3 font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      <Link
        href={href}
        className="mt-5 inline-flex h-10 items-center rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white hover:bg-teal-700"
      >
        {action}
      </Link>
    </div>
  )
}

export default function StudentSectionContent({
  section,
}: {
  section: StudentSection
}) {
  if (section === "overview") return <OverviewSection />
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">
          {section === "my-applications" ? "My Applications" : "Saved Tuitions"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {section === "my-applications"
            ? "Review the status of your tuition applications."
            : "Your bookmarked tuition opportunities."}
        </p>
      </div>
      {section === "my-applications" ? (
        <ApplicationsSection />
      ) : (
        <SavedTuitionsSection />
      )}
    </div>
  )
}
