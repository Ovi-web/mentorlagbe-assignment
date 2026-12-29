import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, Check, Sparkles } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import aboutImage from "@/app/images/online-tutoring-session.jpg"

export function AboutHeroSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="relative isolate overflow-hidden border-b border-border/80 bg-gradient-to-br from-background via-background to-brand/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/3 size-[34rem] rounded-full bg-brand/5 blur-3xl"
      />
      <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-16 sm:px-7 sm:py-20 lg:min-h-[640px] lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-10 lg:py-24">
        <div className="relative z-10">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-xs font-semibold tracking-wide text-brand sm:text-sm">
            <Sparkles aria-hidden="true" className="size-4" />
            ABOUT MENTORLAGBE
          </p>
          <h1
            className="max-w-2xl text-4xl leading-[1.08] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            id="about-title"
          >
            Big ambitions deserve
            <span className="mt-1 block text-brand">personal guidance.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            We bring learners and dedicated mentors together, making it easier
            to find support that fits your subject, schedule, and ambitions.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              className="h-11 gap-2 bg-brand px-5 text-primary-foreground hover:bg-brand/85"
              nativeButton={false}
              render={<Link href="/#featured-tuitions" />}
            >
              Find your mentor
              <ArrowRight aria-hidden="true" />
            </Button>
            <Button
              className="h-11 border-border bg-card text-foreground hover:bg-brand/10 hover:text-brand"
              nativeButton={false}
              render={<Link href="#our-process" />}
              variant="outline"
            >
              See how it works
            </Button>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Check aria-hidden="true" className="size-4 text-brand" />
              Flexible learning options
            </span>
            <span className="inline-flex items-center gap-2">
              <Check aria-hidden="true" className="size-4 text-brand" />
              Clear mentor profiles
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[600px]">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2.5rem] border border-brand/10"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-2xl shadow-brand/10">
            <Image
              alt="A mentor and learner working through a lesson together"
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              src={aboutImage}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/0 to-background/0" />
            <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-border/70 bg-card/90 p-4 shadow-xl shadow-black/20 backdrop-blur-md sm:right-6 sm:bottom-6 sm:left-6 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-primary-foreground">
                  <BookOpen aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">
                    Progress, built together
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The right support can change how learning feels.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
