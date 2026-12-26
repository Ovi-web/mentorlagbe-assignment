import { AlertCircle, CheckCircle2, Inbox, RefreshCw } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@/lib/utils"

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton", className)}
    />
  )
}

export function LoadingCards({ count = 3 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
    >
      {Array.from({ length: count }, (_, index) => (
        <div className="surface-card flex flex-col gap-4 p-4" key={index}>
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="mt-auto h-10 w-full" />
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "surface-card flex flex-col items-start gap-3 p-6 text-left",
        className
      )}
    >
      <Inbox aria-hidden="true" className="size-6 text-primary" />
      <h3 className="text-lg font-semibold text-text">{title}</h3>
      {description ? <p className="max-w-prose text-text-muted">{description}</p> : null}
      {action}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-lg border border-danger-border bg-danger-bg p-4 text-text",
        className
      )}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />
        <p className="max-w-prose">{message}</p>
      </div>
      {onRetry ? (
        <Button onClick={onRetry} size="sm" variant="secondary">
          <RefreshCw aria-hidden="true" className="size-4" />
          Try again
        </Button>
      ) : null}
    </div>
  )
}

export function Notice({
  tone = "success",
  children,
  className,
}: {
  tone?: "success" | "warning" | "danger"
  children: ReactNode
  className?: string
}) {
  const toneClasses: Record<typeof tone, string> = {
    success: "border-success-border bg-success-bg text-success",
    warning: "border-warning-border bg-warning-bg text-warning",
    danger: "border-danger-border bg-danger-bg text-danger",
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 text-base font-medium",
        toneClasses[tone],
        className
      )}
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
    >
      {tone === "success" ? (
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      ) : (
        <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      )}
      <p className="flex-1">{children}</p>
    </div>
  )
}
