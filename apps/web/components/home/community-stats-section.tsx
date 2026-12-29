"use client"

import { useEffect, useState } from "react"
import { GraduationCap, Star, Users } from "lucide-react"

type HomepageStats = {
  tutors: number
  learners: number
  successRate: number | null
}

const statLabels = [
  { key: "tutors", label: "Tutor profiles", icon: GraduationCap },
  { key: "learners", label: "Student learners", icon: Users },
  { key: "successRate", label: "Application success rate", icon: Star },
] as const

const sampleStats: HomepageStats = {
  tutors: 320,
  learners: 1850,
  successRate: 94.2,
}

function isHomepageStats(value: unknown): value is HomepageStats {
  return (
    typeof value === "object" &&
    value !== null &&
    "tutors" in value &&
    typeof value.tutors === "number" &&
    "learners" in value &&
    typeof value.learners === "number" &&
    "successRate" in value &&
    (typeof value.successRate === "number" || value.successRate === null)
  )
}

export function CommunityStatsSection() {
  const [stats, setStats] = useState<HomepageStats | null>(null)
  const [error, setError] = useState("")
  const showSampleStats =
    stats !== null &&
    stats.tutors === 0 &&
    stats.learners === 0 &&
    (stats.successRate === 0 || stats.successRate === null)
  const displayedStats = showSampleStats ? sampleStats : stats

  useEffect(() => {
    const controller = new AbortController()

    async function loadStats() {
      try {
        const response = await fetch("/api/home/stats", {
          cache: "no-store",
          signal: controller.signal,
        })
        const payload: unknown = await response.json()
        if (!response.ok || !isHomepageStats(payload)) {
          throw new Error("Community statistics are temporarily unavailable.")
        }
        setStats(payload)
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Community statistics are temporarily unavailable."
          )
        }
      }
    }

    void loadStats()
    return () => controller.abort()
  }, [])

  return (
    <section
      aria-label="MentorLagbe community statistics"
      className="relative z-10 -mt-5 px-5 pb-5 sm:px-7 lg:px-8"
    >
      <div       className="mx-auto grid max-w-[1120px] grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/80 shadow-2xl shadow-black/20">
        {statLabels.map(({ key, label, icon: Icon }) => (
          <div
            className="flex min-h-[78px] items-center justify-center gap-3 bg-card/95 px-3 py-4 sm:min-h-[86px] sm:gap-4"
            key={key}
          >
            <Icon aria-hidden="true" className="hidden size-5 text-brand sm:block" />
            <div className="text-center sm:text-left">
              <p className="text-lg leading-none font-semibold tracking-tight text-foreground sm:text-xl">
                {displayedStats
                  ? key === "successRate"
                    ? displayedStats.successRate === null
                      ? "—"
                      : `${displayedStats.successRate}%`
                    : `${displayedStats[key].toLocaleString()}${showSampleStats ? "+" : ""}`
                  : "—"}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground sm:text-xs">
                {error
                  ? "Live data unavailable"
                  : `${label}${showSampleStats ? " · sample" : ""}`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
