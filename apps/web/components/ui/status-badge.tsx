import { cn } from "@/lib/utils"

const STATUS_TONES: Record<string, { tone: "success" | "warning" | "danger" | "accent"; label: string }> = {
  approved: { tone: "success", label: "Approved" },
  accepted: { tone: "success", label: "Accepted" },
  active: { tone: "success", label: "Active" },
  paid: { tone: "success", label: "Paid" },
  pro: { tone: "accent", label: "Pro" },
  pending: { tone: "warning", label: "Pending" },
  rejected: { tone: "danger", label: "Rejected" },
  cancelled: { tone: "danger", label: "Cancelled" },
  failed: { tone: "danger", label: "Failed" },
}

function formatStatus(status: string) {
  return status
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const key = status.trim().toLowerCase()
  const config = STATUS_TONES[key]
  const tone = config?.tone ?? "neutral"
  const label = config?.label ?? formatStatus(status)

  return (
    <span
      className={cn("status-badge", className)}
      data-tone={tone}
    >
      {label}
    </span>
  )
}
