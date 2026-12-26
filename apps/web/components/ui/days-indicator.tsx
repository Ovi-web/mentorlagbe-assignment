import { cn } from "@/lib/utils"

export function parseDaysPerWeek(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value)) {
    return value >= 1 && value <= 7 ? value : null
  }
  if (typeof value !== "string") return null
  const match = value.match(/\d+/)
  if (!match) return null
  const count = Number(match[0])
  return count >= 1 && count <= 7 ? count : null
}

export function DaysIndicator({
  value,
  className,
}: {
  value: unknown
  className?: string
}) {
  const count = parseDaysPerWeek(value)
  if (count === null) return null

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2 text-sm text-text-muted", className)}
    >
      <div aria-hidden="true" className="days-strip">
        {Array.from({ length: 7 }, (_, index) => (
          <span
            className="days-cell"
            data-filled={index < count}
            key={index}
          />
        ))}
      </div>
      <span>
        {count} {count === 1 ? "day" : "days"} a week
      </span>
    </div>
  )
}
