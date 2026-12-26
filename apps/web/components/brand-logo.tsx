import Image from "next/image"
import logo from "@/app/images/new logo.png"
import { cn } from "@/lib/utils"

export function BrandLogo({
  className,
  compact = false,
  loading = "lazy",
}: {
  className?: string
  compact?: boolean
  loading?: "eager" | "lazy"
}) {
  if (compact) {
    return (
      <span
        className={cn(
          "relative block size-9 shrink-0 overflow-hidden rounded",
          className
        )}
      >
        <Image
          alt="MentorLagbe"
          className="absolute top-0 left-0 h-full w-auto max-w-none object-contain object-left"
          loading={loading}
          src={logo}
        />
      </span>
    )
  }

  return (
    <Image
      alt="MentorLagbe"
      className={cn("h-10 w-auto object-contain", className)}
      loading={loading}
      src={logo}
    />
  )
}
