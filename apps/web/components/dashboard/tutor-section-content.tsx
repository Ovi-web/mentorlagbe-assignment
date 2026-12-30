"use client"

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock,
  Crown,
  Eye,
  Globe2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Power,
  Trash2,
  Upload,
  UsersRound,
  X,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import ProUpgradeButton from "@/components/dashboard/pro-upgrade-button"
import {
  BackendRequestError,
  backendRequest,
  isApiRecord,
  uploadImageFile,
} from "@/lib/client-api"
import {
  CLASS_LEVEL_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  MODE_OPTIONS,
  SUBJECT_OPTIONS,
} from "@/lib/tuition-options"
import { cn } from "@/lib/utils"

type TutorSection = "overview" | "post-tuition" | "my-tuitions" | "applicants"
type Row = Record<string, unknown>

type TuitionFormValues = {
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  monthlyFee: string
  daysPerWeek: string
  description: string
}

const EMPTY_FORM: TuitionFormValues = {
  title: "",
  subject: SUBJECT_OPTIONS[0],
  classLevel: CLASS_LEVEL_OPTIONS[0],
  mode: "Online",
  location: "",
  monthlyFee: "",
  daysPerWeek: DAYS_PER_WEEK_OPTIONS[2],
  description: "",
}

function text(value: unknown, fallback = "—") {
  return typeof value === "string" && value.trim() ? value : fallback
}

function rowId(row: Row) {
  return text(row.id, "")
}

function formText(value: unknown) {
  return typeof value === "string" ? value : ""
}

function feeValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  if (typeof value === "string" && value.trim()) return value.trim()
  return ""
}

function formatFee(value: unknown) {
  const amount = typeof value === "number" ? value : Number(formText(value))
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
      .toUpperCase() || "S"
  )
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

function withCurrentOption(options: readonly string[], value: string) {
  return value && !options.includes(value) ? [value, ...options] : options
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

export default function TutorSectionContent({
  section,
  initialTuitions = [],
  initialApplicants = [],
  initialError = "",
  userName = "Tutor",
  plan = "free",
  initialPostCount = null,
}: {
  section: TutorSection
  initialTuitions?: Row[]
  initialApplicants?: Row[]
  initialError?: string
  userName?: string
  plan?: "free" | "pro"
  initialPostCount?: number | null
}) {
  if (section === "post-tuition") {
    return (
      <PostTuitionForm
        plan={plan}
        initialPostCount={initialPostCount}
        initialError={initialError}
      />
    )
  }
  if (section === "my-tuitions") {
    return (
      <TutorTuitions
        initialRows={initialTuitions}
        initialError={initialError}
      />
    )
  }
  if (section === "applicants") {
    return (
      <TutorApplicants
        initialRows={initialApplicants}
        initialError={initialError}
      />
    )
  }
  return (
    <TutorOverview
      initialTuitions={initialTuitions}
      initialApplicants={initialApplicants}
      initialError={initialError}
      userName={userName}
      plan={plan}
    />
  )
}

function PostTuitionForm({
  plan,
  initialPostCount,
  initialError,
}: {
  plan: "free" | "pro"
  initialPostCount: number | null
  initialError: string
}) {
  const router = useRouter()
  const [postCount, setPostCount] = React.useState(initialPostCount)
  const [values, setValues] = React.useState<TuitionFormValues>(EMPTY_FORM)
  const [bannerImage, setBannerImage] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState(initialError)
  const [message, setMessage] = React.useState("")
  const atFreePlanLimit =
    plan === "free" && postCount !== null && postCount >= 2

  React.useEffect(() => {
    setPostCount(initialPostCount)
    setError(initialError)
  }, [initialError, initialPostCount])

  function updateField(key: keyof TuitionFormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleBannerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError("")
    try {
      setBannerImage(await uploadImageFile(file))
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The image could not be uploaded."
      )
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setMessage("")

    const description = values.description.trim()
    const monthlyFee = Number(values.monthlyFee)
    if (!values.title.trim()) {
      setError("Please enter a tuition title.")
      setSaving(false)
      return
    }
    if (!values.location.trim()) {
      setError("Please enter a location or online platform.")
      setSaving(false)
      return
    }
    if (atFreePlanLimit) {
      setError("You have reached the free-plan limit of 2 tuition posts.")
      setSaving(false)
      return
    }
    if (plan === "free" && postCount === null) {
      setError(
        initialError ||
          "Could not verify your current tuition posts. Refresh and try again."
      )
      setSaving(false)
      return
    }

    if (description.length < 50) {
      setError("Description must be at least 50 characters.")
      setSaving(false)
      return
    }
    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      setError("Please enter a valid monthly fee.")
      setSaving(false)
      return
    }

    try {
      await backendRequest("tuitions", {
        method: "POST",
        body: JSON.stringify({
          title: values.title.trim(),
          subject: values.subject,
          classLevel: values.classLevel,
          mode: values.mode,
          location: values.location.trim(),
          monthlyFee,
          daysPerWeek: values.daysPerWeek,
          bannerImage: bannerImage || undefined,
          description,
          approvalStatus: "pending",
        }),
      })
      setMessage(
        "Tuition submitted. It will appear in the marketplace after admin approval."
      )
      setPostCount((count) => (count === null ? null : count + 1))
      setValues(EMPTY_FORM)
      setBannerImage("")
      router.refresh()
    } catch (cause) {
      const requestError = cause instanceof BackendRequestError ? cause : null
      const isPlanLimit =
        requestError?.status === 403 &&
        /(free|plan|limit|maximum|2 tuition)/i.test(requestError.message)
      setError(
        isPlanLimit
          ? "You have reached the free-plan limit of 2 tuition posts."
          : cause instanceof Error
            ? cause.message
            : "Could not post this tuition."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Post a New Tuition
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
          Fill in details about the subject, class level, mode, and fees.
          Tuitions will be reviewed by admin prior to publication.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="space-y-5">
          <FormInput
            id="tuition-title"
            label="Tuition Title"
            value={values.title}
            onChange={(value) => updateField("title", value)}
            placeholder="e.g. Master HSC Higher Mathematics & Calculus"
            required
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormSelect
              id="tuition-subject"
              label="Subject"
              value={values.subject}
              onChange={(value) => updateField("subject", value)}
              options={SUBJECT_OPTIONS}
              required
            />
            <FormSelect
              id="tuition-class"
              label="Class Level"
              value={values.classLevel}
              onChange={(value) => updateField("classLevel", value)}
              options={CLASS_LEVEL_OPTIONS}
              required
            />
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Tuition Mode <span className="text-rose-500">*</span>
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-x-8 gap-y-3">
              {MODE_OPTIONS.map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    type="radio"
                    name="tuition-mode"
                    value={mode}
                    checked={values.mode === mode}
                    onChange={(event) =>
                      updateField("mode", event.target.value)
                    }
                    className="size-4 accent-brand"
                  />
                  {mode === "Online"
                    ? "Online (Zoom / Meet)"
                    : "Offline (In-Person / Home Visit)"}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormInput
              id="tuition-monthly-fee"
              label="Monthly Fee (BDT)"
              value={values.monthlyFee}
              onChange={(value) => updateField("monthlyFee", value)}
              type="number"
              min="1"
              prefix="৳"
              placeholder="e.g., 4500"
              required
            />
            <FormSelect
              id="tuition-days"
              label="Days Per Week"
              value={values.daysPerWeek}
              onChange={(value) => updateField("daysPerWeek", value)}
              options={DAYS_PER_WEEK_OPTIONS}
              required
            />
          </div>

          <FormInput
            id="tuition-location"
            label="Location / Online Platform"
            value={values.location}
            onChange={(value) => updateField("location", value)}
            placeholder="e.g., Dhanmondi, Dhaka or Zoom"
            required
          />

          <div>
            <span className="text-sm font-medium text-slate-700">
              Banner Image
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 text-sm font-medium text-slate-600 transition hover:border-teal-400 hover:text-teal-700",
                  uploading && "pointer-events-none opacity-60"
                )}
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {uploading ? "Uploading..." : "Upload Banner Image"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => void handleBannerChange(event)}
                />
              </label>
              {bannerImage ? (
                <div className="flex items-center gap-2">
                  <TuitionThumbnail
                    src={bannerImage}
                    className="h-10 w-16 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => setBannerImage("")}
                    className="text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <label htmlFor="tuition-description" className="block">
            <span className="flex items-center justify-between gap-3 text-sm font-medium text-slate-700">
              <span>
                Tuition Description <span className="text-rose-500">*</span>
              </span>
              <span className="text-xs font-normal text-slate-400">
                {values.description.length} / min 50 chars
              </span>
            </span>
            <textarea
              id="tuition-description"
              value={values.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={6}
              minLength={50}
              required
              placeholder="Describe what students will learn, your teaching methodology, prerequisites, and expected outcomes..."
              className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
            />
          </label>

          {error ? <InlineError message={error} /> : null}
          {message ? (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
            >
              {message}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              href="/dashboard/tutor/my-tuitions"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={
                saving || uploading || (plan === "free" && postCount === null)
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {saving ? "Submitting..." : "Submit Tuition Post"}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

const TUTOR_CONTROLS = [
  {
    title: "Post New Tuition",
    description: "Create a new course offering",
    href: "/dashboard/tutor/post-tuition",
    Icon: Plus,
    iconClass: "bg-teal-50 text-teal-600",
  },
  {
    title: "My Tuitions",
    description: "Edit, activate, or delete posts",
    href: "/dashboard/tutor/my-tuitions",
    Icon: BookOpen,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    title: "Manage Applicants",
    description: "Accept or reject students",
    href: "/dashboard/tutor/applicants",
    Icon: UsersRound,
    iconClass: "bg-purple-50 text-purple-600",
  },
]

function StatCard({
  label,
  value,
  description,
  Icon,
  iconClass,
  badge,
}: {
  label: string
  value: string
  description: string
  Icon: typeof BookOpen
  iconClass: string
  badge?: React.ReactNode
}) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-52px_rgba(167,139,250,0.3)]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="pt-1 text-sm font-medium text-slate-500">{label}</h2>
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            iconClass
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <p className="text-3xl leading-none font-bold tracking-tight text-slate-950">
          {value}
        </p>
        {badge}
      </div>
      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </article>
  )
}

function TutorOverview({
  initialTuitions,
  initialApplicants,
  initialError,
  userName,
  plan,
}: {
  initialTuitions: Row[]
  initialApplicants: Row[]
  initialError: string
  userName: string
  plan: "free" | "pro"
}) {
  const router = useRouter()
  const isPro = plan === "pro"

  const totalTuitions = initialTuitions.length
  const activeApproved = initialTuitions.filter(
    (tuition) =>
      tuition.isActive !== false &&
      String(tuition.approvalStatus).toLowerCase() === "approved"
  ).length
  const totalApplicants = initialApplicants.length

  const cards = [
    {
      label: "Total Tuitions Posted",
      value: String(totalTuitions),
      description: isPro
        ? "Unlimited posts unlocked"
        : "Free plan allows up to 2 posts",
      Icon: BookOpen,
      iconClass: "bg-teal-50 text-teal-600",
      badge: isPro ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100 ring-inset">
          <Crown aria-hidden className="size-3" />
          Pro
        </span>
      ) : null,
    },
    {
      label: "Active/Approved Tuitions",
      value: String(activeApproved),
      description: "Publicly listed and accepting students",
      Icon: CheckCircle2,
      iconClass: "bg-teal-50 text-teal-600",
      badge: null,
    },
    {
      label: "Total Applicants Received",
      value: String(totalApplicants),
      description: "Interested students applied across all posts",
      Icon: UsersRound,
      iconClass: "bg-teal-50 text-teal-600",
      badge: null,
    },
    {
      label: "Current Plan",
      value: isPro ? "PRO" : "FREE",
      description: isPro
        ? "Priority listing in searches"
        : "Upgrade for priority listing",
      Icon: Crown,
      iconClass: "bg-amber-50 text-amber-500",
      badge: null,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="relative mb-6 flex flex-col justify-between gap-4 overflow-hidden rounded-[2rem] border border-brand/25 bg-gradient-to-br from-brand/15 via-card to-card p-6 shadow-[0_30px_90px_-64px_color-mix(in_srgb,var(--brand)_50%,transparent)] sm:flex-row sm:items-center sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-20 size-72 rounded-full bg-brand/10 blur-3xl"
        />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Your tutor workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Tutor Dashboard
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Welcome back, {userName}! Track your tuition listings and incoming
            student applicants.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-brand/20 transition hover:bg-brand/85 focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:outline-none"
        >
          <Plus aria-hidden className="size-4" />
          Post New Tuition
        </Link>
      </header>

      {initialError ? (
        <InlineError message={initialError} retry={() => router.refresh()} />
      ) : null}

      <section
        aria-label="Tutor account statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-52px_rgba(167,139,250,0.3)] sm:p-6">
        <h2 className="text-base font-semibold text-slate-950">
          Tutor Controls
        </h2>

        <div className="mt-4 space-y-3">
          {TUTOR_CONTROLS.map(
            ({ title, description, href, Icon, iconClass }) => (
              <Link
                key={title}
                href={href}
                className="group flex min-h-[64px] items-center gap-4 rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:border-teal-200 hover:bg-teal-50/40"
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    iconClass
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {description}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-teal-600"
                />
              </Link>
            )
          )}
        </div>
      </section>

      {isPro ? (
        <div className="mt-6 rounded-2xl border border-brand/25 bg-gradient-to-r from-brand/10 to-brand/5 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <Crown
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-amber-500"
            />
            <div>
              <h3 className="text-sm font-semibold text-brand">
                Pro Member Active
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                You have unlimited tuition postings and verified tutor badge
                enabled across the platform.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-brand/25 bg-gradient-to-r from-brand/10 to-brand/[0.03] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Crown
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-brand"
              />
              <div>
                <h3 className="text-sm font-semibold text-brand">
                  Upgrade to Pro
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Free tutors can create up to 2 tuition posts. Upgrade for
                  unlimited postings and the verified tutor badge.
                </p>
              </div>
            </div>
            <ProUpgradeButton
              role="tutor"
              plan={plan}
              label="Upgrade — $15/month"
              className="h-9 shrink-0 rounded-lg bg-brand text-xs text-primary-foreground hover:bg-brand/85"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function TutorTuitions({
  initialRows,
  initialError,
}: {
  initialRows: Row[]
  initialError: string
}) {
  const router = useRouter()
  const [rows, setRows] = React.useState<Row[]>(initialRows)
  const [rowsSource, setRowsSource] = React.useState(initialRows)
  const [error, setError] = React.useState(initialError)
  const [errorSource, setErrorSource] = React.useState(initialError)
  const [actionError, setActionError] = React.useState("")
  const [busyId, setBusyId] = React.useState("")
  const [editing, setEditing] = React.useState<Row | null>(null)

  if (rowsSource !== initialRows) {
    setRowsSource(initialRows)
    setRows(initialRows)
  }
  if (errorSource !== initialError) {
    setErrorSource(initialError)
    setError(initialError)
  }

  async function toggleActive(row: Row) {
    const id = rowId(row)
    if (!id || busyId) return
    const active = row.isActive !== false

    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !active }),
      })
      setRows((current) =>
        current.map((item) =>
          rowId(item) === id ? { ...item, isActive: !active } : item
        )
      )
      router.refresh()
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not update this tuition."
      )
    } finally {
      setBusyId("")
    }
  }

  async function deleteTuition(id: string) {
    if (busyId || !window.confirm("Delete this tuition post?")) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      setRows((current) => current.filter((row) => rowId(row) !== id))
      router.refresh()
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not delete this tuition."
      )
    } finally {
      setBusyId("")
    }
  }

  function handleSaved(id: string, updates: Row) {
    setRows((current) =>
      current.map((row) => (rowId(row) === id ? { ...row, ...updates } : row))
    )
    setEditing(null)
    router.refresh()
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            My Tuitions
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
            Manage your created tuition listings, toggle availability, or make
            updates.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible:ring-4 focus-visible:ring-teal-500/25 focus-visible:outline-none"
        >
          <Plus aria-hidden className="size-4" />
          Post New Tuition
        </Link>
      </div>

      {error ? (
        <InlineError message={error} retry={() => router.refresh()} />
      ) : null}
      {actionError ? <InlineError message={actionError} /> : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.025)]">
        {error ? null : rows.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <BookOpen className="size-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No tuitions posted yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Create your first tuition post and it will appear here for review.
            </p>
            <Link
              href="/dashboard/tutor/post-tuition"
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-teal-600 px-4 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="size-3.5" />
              Post New Tuition
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead className="bg-slate-50/80">
                <tr className="border-b border-slate-200">
                  <TableHeading className="w-[30%]">Tuition</TableHeading>
                  <TableHeading className="w-[19%]">
                    Subject &amp; Level
                  </TableHeading>
                  <TableHeading className="w-[13%]">Monthly Fee</TableHeading>
                  <TableHeading className="w-[14%]">
                    Approval Status
                  </TableHeading>
                  <TableHeading className="w-[13%]">Active Status</TableHeading>
                  <TableHeading className="w-[11%] text-right">
                    Actions
                  </TableHeading>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const id = rowId(row)
                  const active = row.isActive !== false
                  const approvalStatus = text(row.approvalStatus, "pending")
                  const mode = text(row.mode, "Not specified")
                  const location = text(row.location, "")
                  const title = text(row.title)
                  const detailsHref = id
                    ? `/dashboard/tutor/tuitions/${encodeURIComponent(id)}`
                    : ""

                  return (
                    <tr
                      key={id || text(row.title)}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {detailsHref ? (
                            <Link
                              href={detailsHref}
                              aria-label={`View details for ${title}`}
                              className="group flex min-w-0 items-center gap-3"
                            >
                              <TuitionThumbnail
                                src={imageSource(row)}
                                className="h-12 w-[72px] shrink-0 rounded-lg"
                              />
                              <span className="max-w-[250px] truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-teal-700">
                                {title}
                              </span>
                            </Link>
                          ) : (
                            <div className="flex min-w-0 items-center gap-3">
                              <TuitionThumbnail
                                src={imageSource(row)}
                                className="h-12 w-[72px] shrink-0 rounded-lg"
                              />
                              <span className="max-w-[250px] truncate text-sm font-semibold text-slate-900">
                                {title}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 pl-[84px] text-xs text-slate-500">
                          {isOnlineMode(mode) ? (
                            <Globe2 className="size-3.5 text-teal-600" />
                          ) : (
                            <MapPin className="size-3.5 text-amber-600" />
                          )}
                          {isOnlineMode(mode) ? "Online" : location || mode}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex max-w-full rounded-md bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800">
                          {text(row.subject, "Other")}
                        </span>
                        <p className="mt-1.5 text-xs text-slate-500">
                          Class {text(row.classLevel, "Not specified")}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                        {formatFee(row.monthlyFee)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={approvalStatus} />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          disabled={busyId !== ""}
                          onClick={() => void toggleActive(row)}
                          className={cn(
                            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
                            active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
                          )}
                        >
                          {busyId === id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Power className="size-3.5" />
                          )}
                          {active ? "Active" : "Closed"}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <IconButton
                            label="View tuition"
                            disabled={!id}
                            onClick={() =>
                              router.push(
                                `/dashboard/tutor/tuitions/${encodeURIComponent(id)}`
                              )
                            }
                          >
                            <Eye className="size-4" />
                          </IconButton>
                          <IconButton
                            label="Edit tuition"
                            onClick={() => setEditing(row)}
                          >
                            <Pencil className="size-4" />
                          </IconButton>
                          <IconButton
                            label="Delete tuition"
                            tone="danger"
                            disabled={busyId !== ""}
                            onClick={() => void deleteTuition(id)}
                          >
                            {busyId === id ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Trash2 className="size-4" />
                            )}
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing ? (
        <EditTuitionDialog
          tuition={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  )
}

function TutorApplicants({
  initialRows,
  initialError,
}: {
  initialRows: Row[]
  initialError: string
}) {
  const router = useRouter()
  const [rows, setRows] = React.useState<Row[]>(initialRows)
  const [rowsSource, setRowsSource] = React.useState(initialRows)
  const [error, setError] = React.useState(initialError)
  const [errorSource, setErrorSource] = React.useState(initialError)
  const [actionError, setActionError] = React.useState("")
  const [busyId, setBusyId] = React.useState("")

  if (rowsSource !== initialRows) {
    setRowsSource(initialRows)
    setRows(initialRows)
  }
  if (errorSource !== initialError) {
    setErrorSource(initialError)
    setError(initialError)
  }

  async function updateApplication(id: string, status: string) {
    if (busyId) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`applications/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })
      setRows((current) =>
        current.map((row) => (rowId(row) === id ? { ...row, status } : row))
      )
      router.refresh()
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not update the application."
      )
    } finally {
      setBusyId("")
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Manage Applicants
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
          Review candidate applications submitted to your courses and approve or
          decline students.
        </p>
      </header>

      {error ? (
        <InlineError message={error} retry={() => router.refresh()} />
      ) : null}
      {actionError ? <InlineError message={actionError} /> : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.025)]">
        {error ? null : rows.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <UsersRound className="size-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No student applications yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Applications to your tuition posts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead className="bg-slate-50/80">
                <tr className="border-b border-slate-200">
                  <TableHeading className="w-[20%]">Student</TableHeading>
                  <TableHeading className="w-[20%]">Contact Info</TableHeading>
                  <TableHeading className="w-[24%]">
                    Tuition Course
                  </TableHeading>
                  <TableHeading className="w-[14%]">
                    Schedule &amp; Note
                  </TableHeading>
                  <TableHeading className="w-[12%]">Status</TableHeading>
                  <TableHeading className="w-[10%] text-right">
                    Actions
                  </TableHeading>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const id = rowId(row)
                  const student = isApiRecord(row.student) ? row.student : {}
                  const tuition = isApiRecord(row.tuition) ? row.tuition : {}
                  const name = text(student.name, "Student")
                  const email = text(student.email, "")
                  const phone =
                    text(student.phoneNumber, "") ||
                    text(student.phone, "") ||
                    text(row.phoneNumber, "")
                  const status = text(row.status, "pending")
                  const pending = status.toLowerCase() === "pending"
                  const schedule =
                    text(row.preferredSchedule, "") || text(row.schedule, "")
                  const note = text(row.note, "")

                  return (
                    <tr
                      key={id || `${name}-${email}`}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <StudentAvatar name={name} />
                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate text-sm font-semibold text-slate-900">
                              {name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Applied {formatDate(row.appliedAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5 text-xs text-slate-500">
                          <p className="flex items-center gap-1.5">
                            <Mail className="size-3.5 shrink-0" />
                            <span className="max-w-[210px] truncate">
                              {email || "—"}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="size-3.5 shrink-0" />
                            {phone || "—"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="max-w-[250px] truncate text-sm font-medium text-slate-900">
                          {text(tuition.title, "Tuition")}
                        </p>
                        <p className="mt-1 text-xs font-medium text-teal-700">
                          {text(tuition.subject, "—")}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5 text-xs text-slate-500">
                          <p className="flex items-start gap-1.5">
                            <Clock className="mt-0.5 size-3.5 shrink-0" />
                            <span>
                              <span className="font-medium text-slate-700">
                                Preferred:
                              </span>{" "}
                              {schedule || "Flexible timing"}
                            </span>
                          </p>
                          <p className="line-clamp-2">
                            <span className="font-medium text-slate-700">
                              Note:
                            </span>{" "}
                            {note || "No note provided"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-6 py-4">
                        {pending ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                void updateApplication(id, "accepted")
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {busyId === id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                void updateApplication(id, "rejected")
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              <X className="size-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <p className="text-right text-xs font-medium text-slate-400">
                            Responded
                          </p>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function TableHeading({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <th
      scope="col"
      className={cn(
        "px-6 py-4 text-[11px] font-semibold tracking-wide text-slate-500 uppercase",
        className
      )}
    >
      {children}
    </th>
  )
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

function TuitionThumbnail({
  src,
  className,
}: {
  src: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center bg-slate-100 bg-cover bg-center text-slate-400",
        className
      )}
      style={src ? { backgroundImage: `url("${src}")` } : undefined}
    >
      {src ? null : <BookOpen className="size-4" />}
    </span>
  )
}

function StudentAvatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-primary-foreground"
      )}
    >
      {initials(name)}
    </span>
  )
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
  tone = "default",
}: {
  label: string
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  tone?: "default" | "danger"
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        tone === "danger"
          ? "hover:bg-rose-50 hover:text-rose-600"
          : "hover:bg-slate-100 hover:text-slate-700"
      )}
    >
      {children}
    </button>
  )
}

function FormInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  prefix,
  required = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  min?: string
  prefix?: string
  required?: boolean
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="relative mt-2">
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type={type}
          min={min}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          className={cn(
            "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10",
            prefix && "pl-7"
          )}
        />
      </div>
    </label>
  )
}

function FormSelect({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  required?: boolean
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 pr-9 text-sm text-slate-800 outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500" />
      </div>
    </label>
  )
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  React.useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", closeOnEscape)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      window.removeEventListener("keydown", closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto p-4 py-10 sm:items-center">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function EditTuitionDialog({
  tuition,
  onClose,
  onSaved,
}: {
  tuition: Row
  onClose: () => void
  onSaved: (id: string, updates: Row) => void
}) {
  const id = rowId(tuition)
  const [values, setValues] = React.useState<TuitionFormValues>({
    title: formText(tuition.title),
    subject: text(tuition.subject, SUBJECT_OPTIONS[0]),
    classLevel: text(tuition.classLevel, CLASS_LEVEL_OPTIONS[0]),
    mode: text(tuition.mode, "Online"),
    location: text(tuition.location, ""),
    monthlyFee: feeValue(tuition.monthlyFee),
    daysPerWeek: text(tuition.daysPerWeek, DAYS_PER_WEEK_OPTIONS[2]),
    description: formText(tuition.description),
  })
  const [bannerImage, setBannerImage] = React.useState(imageSource(tuition))
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")

  function updateField(key: keyof TuitionFormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleBannerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError("")
    try {
      setBannerImage(await uploadImageFile(file))
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The image could not be uploaded."
      )
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!id) {
      setError("This tuition record is missing an id.")
      return
    }

    const monthlyFee = Number(values.monthlyFee)
    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      setError("Please enter a valid monthly fee.")
      return
    }
    if (!values.title.trim() || !values.location.trim()) {
      setError("Please enter a tuition title and location.")
      return
    }
    if (values.description.trim().length < 50) {
      setError("Description must be at least 50 characters.")
      return
    }

    const updates = {
      title: values.title.trim(),
      subject: values.subject,
      classLevel: values.classLevel,
      mode: values.mode,
      location: values.location.trim(),
      monthlyFee,
      daysPerWeek: values.daysPerWeek,
      description: values.description.trim(),
      bannerImage,
    }

    setSaving(true)
    setError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      })
      onSaved(id, updates)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update this tuition."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Edit Tuition" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormInput
          id="edit-title"
          label="Tuition Title"
          value={values.title}
          onChange={(value) => updateField("title", value)}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            id="edit-subject"
            label="Subject"
            value={values.subject}
            onChange={(value) => updateField("subject", value)}
            options={withCurrentOption(SUBJECT_OPTIONS, values.subject)}
            required
          />
          <FormSelect
            id="edit-class"
            label="Class Level"
            value={values.classLevel}
            onChange={(value) => updateField("classLevel", value)}
            options={withCurrentOption(CLASS_LEVEL_OPTIONS, values.classLevel)}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            id="edit-mode"
            label="Tuition Mode"
            value={values.mode}
            onChange={(value) => updateField("mode", value)}
            options={withCurrentOption(MODE_OPTIONS, values.mode)}
            required
          />
          <FormInput
            id="edit-fee"
            label="Monthly Fee (BDT)"
            value={values.monthlyFee}
            onChange={(value) => updateField("monthlyFee", value)}
            type="number"
            min="1"
            prefix="৳"
            required
          />
        </div>
        <FormInput
          id="edit-location"
          label="Location / Online Platform"
          value={values.location}
          onChange={(value) => updateField("location", value)}
          required
        />
        <FormSelect
          id="edit-days"
          label="Days Per Week"
          value={values.daysPerWeek}
          onChange={(value) => updateField("daysPerWeek", value)}
          options={withCurrentOption(DAYS_PER_WEEK_OPTIONS, values.daysPerWeek)}
          required
        />
        <div>
          <span className="text-sm font-medium text-slate-700">
            Banner Image
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 text-sm font-medium text-slate-600 transition hover:border-teal-400 hover:text-teal-700",
                uploading && "pointer-events-none opacity-60"
              )}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {uploading ? "Uploading..." : "Change Banner Image"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => void handleBannerChange(event)}
              />
            </label>
            {bannerImage ? (
              <div className="flex items-center gap-2">
                <TuitionThumbnail
                  src={bannerImage}
                  className="h-10 w-16 rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setBannerImage("")}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <label htmlFor="edit-description" className="block">
          <span className="text-sm font-medium text-slate-700">
            Tuition Description <span className="text-rose-500">*</span>
          </span>
          <textarea
            id="edit-description"
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={4}
            minLength={50}
            required
            className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
          />
        </label>

        {error ? <InlineError message={error} /> : null}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function InlineError({
  message,
  retry,
}: {
  message: string
  retry?: () => void
}) {
  return (
    <div
      role="alert"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <span className="flex items-center gap-2">
        <CircleAlert className="size-4 shrink-0" />
        {message}
      </span>
      {retry ? (
        <button
          type="button"
          onClick={retry}
          className="font-semibold underline underline-offset-2"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}
