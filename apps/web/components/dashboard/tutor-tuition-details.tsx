"use client"

import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  CalendarDays,
  CircleAlert,
  Clock,
  Loader2,
  MapPin,
  Share2,
  Star,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { cn } from "@/lib/utils"

type Row = Record<string, unknown>

function text(value: unknown, fallback = "—") {
  return typeof value === "string" && value.trim() ? value : fallback
}

function imageSource(row: Row) {
  const value =
    row.bannerImage ??
    row.bannerUrl ??
    row.imageUrl ??
    row.image ??
    row.thumbnail
  return typeof value === "string" && value.trim() ? value : ""
}

function isOnlineMode(mode: string) {
  return mode.toLowerCase().includes("online")
}

function formatFee(value: unknown) {
  const amount = typeof value === "number" ? value : Number(text(value, ""))
  if (!Number.isFinite(amount)) return "—"

  return `৳${amount.toLocaleString("en-US")}`
}

function formatDate(value: unknown) {
  if (typeof value !== "string" || !value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "T"
  )
}

function statusTone(status: string) {
  const normalized = status.toLowerCase()
  if (normalized === "approved" || normalized === "accepted") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700"
  }
  if (normalized === "rejected") {
    return "border-rose-200 bg-rose-50 text-rose-600"
  }
  if (normalized === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-700"
  }
  return "border-slate-200 bg-slate-50 text-slate-600"
}

function statusDot(status: string) {
  const normalized = status.toLowerCase()
  if (normalized === "approved" || normalized === "accepted") {
    return "bg-emerald-500"
  }
  if (normalized === "rejected") return "bg-rose-500"
  if (normalized === "pending") return "bg-amber-500"
  return "bg-slate-400"
}

function StatusBadge({ status }: { status: string }) {
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Pending"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        statusTone(status)
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", statusDot(status))}
      />
      {label}
    </span>
  )
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-teal-700"
    >
      <ArrowLeft aria-hidden className="size-3.5" />
      {label}
    </Link>
  )
}

function BannerActions() {
  const [saved, setSaved] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="absolute top-3 right-3 flex gap-2">
      <button
        type="button"
        onClick={() => void share()}
        title={copied ? "Link copied" : "Copy link"}
        aria-label={copied ? "Link copied" : "Copy link"}
        className="flex size-9 items-center justify-center rounded-full bg-white text-slate-600 shadow-md transition hover:text-teal-700"
      >
        <Share2 aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => setSaved((value) => !value)}
        title={saved ? "Saved" : "Save tuition"}
        aria-label={saved ? "Saved" : "Save tuition"}
        aria-pressed={saved}
        className={cn(
          "flex size-9 items-center justify-center rounded-full bg-white shadow-md transition",
          saved ? "text-teal-600" : "text-slate-600 hover:text-teal-700"
        )}
      >
        <Bookmark
          aria-hidden
          className={cn("size-4", saved && "fill-current")}
        />
      </button>
    </div>
  )
}

function Banner({
  src,
  modeLabel,
  location,
}: {
  src: string
  modeLabel: string
  location: string
}) {
  const place =
    location && location !== "Location not specified" ? location : ""

  return (
    <div className="relative aspect-[19/10] w-full overflow-hidden rounded-2xl bg-slate-100">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span
          aria-hidden
          className="flex size-full items-center justify-center bg-brand/10 text-brand"
        >
          <BookOpen className="size-10" />
        </span>
      )}
      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
        <MapPin aria-hidden className="size-3" />
        {place ? `${modeLabel} · ${place}` : modeLabel}
      </span>
      <BannerActions />
    </div>
  )
}

function DetailRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-xs text-slate-500">{label}</dt>
      <dd className="min-w-0 text-right text-xs font-semibold text-slate-800">
        {children}
      </dd>
    </div>
  )
}

function MentorCard({ name, email }: { name: string; email: string }) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-primary-foreground"
      >
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
        <p className="truncate text-xs text-slate-400">{email || "—"}</p>
      </div>
    </div>
  )
}

function SummaryCard({
  tuition,
  mentorEmail,
  showTutorNotice,
}: {
  tuition: Row
  mentorEmail: string
  showTutorNotice: boolean
}) {
  const mode = text(tuition.mode, "Not specified")
  const subject = text(tuition.subject, "Other")
  const classLevel = text(tuition.classLevel, "Not specified")
  const location = text(tuition.location, "")
  const daysPerWeek = text(tuition.daysPerWeek, "—")
  const approvalStatus = text(tuition.approvalStatus, "pending")
  const mentorName = text(tuition.tutorName, "Tutor")
  const online = isOnlineMode(mode)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.025)]">
      <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
        Monthly Tuition Fee
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
        {formatFee(tuition.monthlyFee)}
        <span className="ml-1 text-sm font-medium text-slate-400">/month</span>
      </p>

      <hr className="my-4 border-slate-100" />

      <dl className="space-y-3">
        <DetailRow label="Subject">{subject}</DetailRow>
        <DetailRow label="Class Level">{classLevel}</DetailRow>
        <DetailRow label="Delivery Mode">
          <span className={online ? "text-teal-600" : "text-amber-600"}>
            {mode}
          </span>
        </DetailRow>
        <DetailRow label="Location">{location || "—"}</DetailRow>
        <DetailRow label="Weekly Classes">{daysPerWeek}</DetailRow>
        <DetailRow label="Status">
          <StatusBadge status={approvalStatus} />
        </DetailRow>
      </dl>

      <hr className="my-4 border-slate-100" />

      <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
        Tuition Mentor
      </p>
      <MentorCard name={mentorName} email={mentorEmail} />

      {showTutorNotice ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-center text-xs font-medium text-amber-700">
          Only students can apply for tuitions.
        </div>
      ) : null}
    </div>
  )
}

function ReviewsCard() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.025)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Student Reviews &amp; Feedback
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Real experiences from accepted tuition attendees.
          </p>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-bold text-slate-950">0.0</span>
          <div>
            <div aria-hidden className="flex gap-1">
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  className="size-3.5 fill-slate-200 text-slate-200"
                />
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">0 reviews</p>
          </div>
        </div>
      </div>

      <p className="mt-6 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
        No reviews yet. Accepted students will be able to share feedback after
        their classes.
      </p>
    </section>
  )
}

export default function TutorTuitionDetails({
  tuition,
  mentorEmail,
  loadError = "",
  backHref = "/dashboard/tutor/my-tuitions",
  studentView = false,
}: {
  tuition: Row | null
  mentorEmail: string
  loadError?: string
  backHref?: string
  studentView?: boolean
}) {
  const router = useRouter()

  if (!tuition || loadError) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <BackLink
          href={backHref}
          label={
            studentView ? "Back to My Applications" : "Back to All Tuitions"
          }
        />
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center sm:px-8"
        >
          <CircleAlert className="mx-auto size-8 text-rose-500" />
          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Tuition details unavailable
            </h1>
            <p className="mt-1.5 text-sm text-rose-700">
              {loadError || "This tuition post could not be found."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              <Loader2 aria-hidden className="size-4" />
              Try again
            </button>
            <Link
              href={backHref}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
            >
              Back to All Tuitions
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const mode = text(tuition.mode, "Not specified")
  const location = text(tuition.location, "")
  const modeLabel = isOnlineMode(mode) ? "Online" : "In-Person"
  const mentorName = text(tuition.tutorName, "Tutor")
  const daysPerWeek = text(tuition.daysPerWeek, "—")

  return (
    <div className="mx-auto w-full max-w-6xl">
      <BackLink
        href={backHref}
        label={studentView ? "Back to My Applications" : "Back to All Tuitions"}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-5">
          <Banner
            src={imageSource(tuition)}
            modeLabel={modeLabel}
            location={location}
          />

          <div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800">
                {text(tuition.subject, "Other")}
              </span>
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Class {text(tuition.classLevel, "Not specified")}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {text(tuition.title)}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <UserRound aria-hidden className="size-3.5 text-slate-400" />
                Mentor: <span className="font-medium">{mentorName}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock aria-hidden className="size-3.5 text-teal-600" />
                Schedule: <span className="font-medium">{daysPerWeek}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays aria-hidden className="size-3.5 text-slate-400" />
                Posted:{" "}
                <span className="font-medium">
                  {formatDate(tuition.createdAt)}
                </span>
              </span>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.025)] sm:p-6">
            <h2 className="text-base font-semibold text-slate-950">
              About This Tuition
            </h2>
            <p className="mt-2.5 text-sm leading-6 whitespace-pre-line text-slate-600">
              {text(tuition.description, "No description provided.")}
            </p>
          </section>

          <ReviewsCard />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SummaryCard
            tuition={tuition}
            mentorEmail={mentorEmail}
            showTutorNotice={!studentView}
          />
        </aside>
      </div>
    </div>
  )
}
