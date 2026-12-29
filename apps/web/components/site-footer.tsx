import Link from "next/link"
import { ArrowRight, Mail, MapPin } from "lucide-react"

import { BrandLogo } from "@/components/brand-logo"

export function SiteFooter() {
  return (
    <footer
      className="border-t border-border/80 bg-gradient-to-b from-muted/55 to-muted px-5 py-8 sm:px-7 sm:py-10 lg:px-8"
      id="footer"
    >
      <div className="mx-auto grid max-w-[1120px] gap-7 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr]">
        <div>
          <Link
            aria-label="MentorLagbe home"
            className="inline-flex w-fit items-center"
            href="/#home"
          >
            <BrandLogo className="h-10 w-[164px] object-contain" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Find a tutor who fits your goals and make steady progress with
            personal learning support.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-wide text-foreground">
            EXPLORE
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link
                className="transition-colors hover:text-brand"
                href="/#home"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                className="transition-colors hover:text-brand"
                href="/#featured-tuitions"
              >
                Browse tutors
              </Link>
            </li>
            <li>
              <Link
                className="transition-colors hover:text-brand"
                href="/pricing"
              >
                Pricing
              </Link>
            </li>
            <li>
              <Link
                className="transition-colors hover:text-brand"
                href="/about"
              >
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-wide text-foreground">
            CONTACT
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <Mail aria-hidden="true" className="size-4 text-brand" />
              <a
                className="transition-colors hover:text-brand"
                href="mailto:hello@mentorlagbe.com"
              >
                hello@mentorlagbe.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin aria-hidden="true" className="size-4 text-brand" />
              Learn from wherever you are
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-wide text-foreground">
            STAY CONNECTED
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Discover study ideas, mentor stories, and practical learning
            resources.
          </p>
          <Link
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-brand transition-colors hover:text-primary"
            href="/#subjects"
          >
            Explore subjects
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-7 flex max-w-[1120px] flex-col gap-3 border-t border-border/80 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 MentorLagbe. All rights reserved.</p>
        <div className="flex gap-5">
          <Link className="transition-colors hover:text-brand" href="/about">
            About
          </Link>
          <Link className="transition-colors hover:text-brand" href="/pricing">
            Pricing
          </Link>
          <Link
            className="transition-colors hover:text-brand"
            href="/#featured-tuitions"
          >
            Tutors
          </Link>
        </div>
      </div>
    </footer>
  )
}
