import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Search,
  Sparkles,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import tutoringSessionImage from "@/app/images/online-tutoring-session.jpg"

const popularSubjects = [
  ["Mathematics", "Mathematics"],
  ["Physics", "Physics"],
  ["Programming", "Programming"],
  ["IELTS Prep", "IELTS"],
  ["Biology", "Biology"],
] as const

export function HomeHeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate scroll-mt-24 overflow-hidden border-b border-border/80 bg-background"
      id="home"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 right-[4%] size-[38rem] rounded-full bg-brand/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 left-[8%] size-[30rem] rounded-full bg-violet-700/10 blur-[110px]"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.94fr)] lg:gap-12">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-brand">
              <Sparkles aria-hidden="true" className="size-3.5" />
              THE BETTER WAY OF LEARNING — FINALLY HERE
            </div>

            <h1
              className="max-w-[620px] text-4xl leading-[1.05] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.55rem]"
              id="hero-title"
            >
              Master any subject with top-tier tutors{" "}
              <span className="text-brand">&amp; cohort batches</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Find expert tutors and focused learning cohorts for your goals,
              schedule, and next big step.
            </p>

            <form
              action="/tuitions"
              className="mt-7 max-w-[610px] rounded-2xl border border-border bg-card/90 p-2 shadow-2xl shadow-black/20 backdrop-blur"
              method="get"
            >
              <label className="flex items-center gap-3 px-3">
                <Search
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <input
                  aria-label="Search tuitions by subject, class, or keyword"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-0"
                  name="q"
                  placeholder="Search tuitions, tutors, or subjects..."
                  type="search"
                />
              </label>
              <div className="mt-2 flex flex-col gap-2 border-t border-border/70 pt-2 sm:flex-row">
                <label className="sr-only" htmlFor="hero-subject">
                  Filter by subject
                </label>
                <select
                  className="h-10 min-w-0 flex-1 rounded-xl bg-background px-3 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  defaultValue=""
                  id="hero-subject"
                  name="subject"
                >
                  <option value="">All subjects</option>
                  <option>Mathematics</option>
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Biology</option>
                  <option>English</option>
                  <option>Programming</option>
                  <option>IELTS</option>
                  <option>Accounting</option>
                </select>
                <Button
                  className="h-10 shrink-0 gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-primary-foreground hover:bg-brand/85"
                  type="submit"
                >
                  Explore tuitions
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-medium text-muted-foreground">
                Popular:
              </span>
              {popularSubjects.map(([label, subject]) => (
                <Link
                  className="rounded-full border border-border/80 bg-card/70 px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-brand/50 hover:text-brand"
                  href={`/tuitions?subject=${encodeURIComponent(subject)}`}
                  key={label}
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex -space-x-2" aria-hidden="true">
                {["M", "A", "R", "S"].map((initial, index) => (
                  <span
                    className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-brand/90 to-violet-700 text-[9px] font-bold text-white"
                    key={initial}
                    style={{ opacity: 1 - index * 0.08 }}
                  >
                    {initial}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Find the right guidance for your next goal
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2rem] bg-brand/15 blur-3xl"
            />
            <div className="relative rounded-[1.75rem] border border-brand/25 bg-card/70 p-2 shadow-[0_30px_100px_-35px_rgba(124,58,237,0.55)]">
              <div className="relative aspect-[1.12] overflow-hidden rounded-[1.35rem] bg-muted">
                <Image
                  alt="A learner taking notes during an online tutoring session"
                  className="object-cover object-[58%_center]"
                  fill
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  src={tutoringSessionImage}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09070f]/65 via-transparent to-[#09070f]/10" />

                <div className="absolute top-4 left-4 max-w-[205px] rounded-xl border border-white/15 bg-[#100d18]/85 p-3 shadow-xl backdrop-blur-md sm:top-6 sm:left-6">
                  <p className="text-[9px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
                    Learning made personal
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-white">
                    A better way to reach your goals
                  </p>
                  <p className="mt-1 text-[10px] text-white/65">
                    Find your subject, tutor, and schedule.
                  </p>
                </div>

                <div className="absolute top-4 right-4 rounded-full border border-white/15 bg-[#100d18]/80 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg backdrop-blur sm:top-6 sm:right-6">
                  <span className="mr-1.5 text-amber-300">✦</span>
                  Learn at your pace
                </div>

                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 sm:right-6 sm:bottom-6 sm:left-6">
                  <div className="rounded-xl border border-white/15 bg-[#100d18]/85 p-3 shadow-xl backdrop-blur-md">
                    <p className="text-[9px] text-white/60">Your next step</p>
                    <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-white">
                      <BookOpen aria-hidden="true" className="size-3.5 text-brand" />
                      Explore a learning match
                    </p>
                  </div>
                  <Button
                    className="h-9 gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-primary-foreground hover:bg-brand/85"
                    nativeButton={false}
                    render={<Link href="/tuitions" />}
                  >
                    Find a tutor
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-border/80 bg-card/95 px-4 py-2 text-[10px] font-medium text-muted-foreground shadow-xl backdrop-blur">
              Your goals. Your schedule. Your MentorLagbe.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
