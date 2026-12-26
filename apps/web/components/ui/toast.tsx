"use client"

import { AlertCircle, CheckCircle2, X } from "lucide-react"

export function Toast({
  message,
  tone = "success",
  onDismiss,
}: {
  message: string
  tone?: "success" | "warning" | "danger"
  onDismiss: () => void
}) {
  return (
    <div
      aria-live={tone === "danger" || tone === "warning" ? "assertive" : "polite"}
      className="fixed right-4 bottom-4 z-[70] flex max-w-sm items-start gap-3 rounded-lg border border-border bg-surface p-4 text-text shadow-lg"
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
    >
      {tone === "success" ? (
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
      ) : (
        <AlertCircle
          aria-hidden="true"
          className={tone === "danger" ? "mt-0.5 size-5 shrink-0 text-danger" : "mt-0.5 size-5 shrink-0 text-warning"}
        />
      )}
      <p className="flex-1 leading-6">{message}</p>
      <button
        aria-label="Dismiss notification"
        className="rounded p-1 text-text-muted hover:bg-surface-subtle hover:text-text"
        onClick={onDismiss}
        type="button"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
