import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

export function HomeCallToActionSection() {
  return (
    <section className="px-5 pb-12 sm:px-7 sm:pb-14 lg:px-8">
      <div className="relative mx-auto max-w-[1120px] overflow-hidden rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/25 via-[#171122] to-background px-6 py-9 text-center shadow-[0_32px_100px_-60px_color-mix(in_srgb,var(--brand)_50%,transparent)] sm:px-10 sm:py-11">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 size-80 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl"
        />
        <p className="relative mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
          YOUR NEXT STEP
        </p>
        <h2 className="relative mx-auto max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Take the next step toward academic mastery
        </h2>
        <p className="relative mx-auto mt-2 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
          Find a tutor, join a focused batch, and build skills with support that
          fits your goals.
        </p>
        <div className="relative mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            className="h-11 gap-2 bg-brand px-5 text-primary-foreground hover:bg-brand/85"
            nativeButton={false}
            render={<Link href="#featured-tuitions" />}
          >
            Find a tutor
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button
            className="h-11 border-border text-foreground hover:bg-brand/10 hover:text-brand"
            nativeButton={false}
            render={<Link href="#how-it-works" />}
            variant="outline"
          >
            Become a tutor
          </Button>
        </div>
      </div>
    </section>
  )
}
