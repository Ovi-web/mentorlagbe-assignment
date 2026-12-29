import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

export function AboutCallToActionSection() {
  return (
    <section className="px-5 py-20 sm:px-7 sm:py-24 lg:px-10">
      <div className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[2rem] border border-brand/25 bg-gradient-to-br from-brand/15 via-muted/90 to-background px-6 py-14 text-center shadow-[0_32px_100px_-60px_color-mix(in_srgb,var(--brand)_50%,transparent)] sm:px-10 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 size-96 -translate-x-1/2 rounded-full bg-brand/15 blur-3xl"
        />
        <p className="relative mb-3 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand">
          START WITH ONE SMALL STEP
        </p>
        <h2 className="relative mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Your next learning chapter begins here.
        </h2>
        <p className="relative mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Find a mentor who understands your goals or share your experience with
          learners ready to grow.
        </p>
        <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            className="h-11 gap-2 bg-brand px-5 text-primary-foreground hover:bg-brand/85"
            nativeButton={false}
            render={<Link href="/#featured-tuitions" />}
          >
            Explore tutors
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button
            className="h-11 border-border bg-card text-foreground hover:bg-brand/10 hover:text-brand"
            nativeButton={false}
            render={<Link href="/#how-it-works" />}
            variant="outline"
          >
            Learn how it works
          </Button>
        </div>
      </div>
    </section>
  )
}
