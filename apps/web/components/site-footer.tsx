import Link from "next/link"
import { ArrowRight, Mail, MapPin } from "lucide-react"

import { BrandLogo } from "@/components/brand-logo"

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface" id="footer">
      <div className="page-container grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            aria-label="MentorLagbe home"
            className="inline-flex w-fit items-center"
            href="/#home"
          >
            <BrandLogo />
          </Link>
          <p className="mt-4 max-w-xs text-base text-text-muted">
            Find a tutor who fits your goals and make steady progress with
            personal learning support.
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-text">Explore</h2>
          <ul className="mt-4 space-y-2 text-base text-text-muted">
            <li>
              <Link className="hover:text-primary" href="/#home">
                Home
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/#featured-tuitions">
                Browse tutors
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/pricing">
                Pricing
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/about">
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-base font-semibold text-text">Contact</h2>
          <ul className="mt-4 space-y-3 text-base text-text-muted">
            <li className="flex items-center gap-2.5">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <a className="hover:text-primary" href="mailto:hello@mentorlagbe.com">
                hello@mentorlagbe.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
              Learn from wherever you are
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-base font-semibold text-text">Stay connected</h2>
          <p className="mt-4 text-base text-text-muted">
            Discover study ideas, mentor stories, and practical learning
            resources.
          </p>
          <Link
            className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-primary hover:underline"
            href="/#subjects"
          >
            Explore subjects
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>

      <div className="page-container flex flex-col gap-3 border-t border-border py-6 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 MentorLagbe. All rights reserved.</p>
        <div className="flex gap-5">
          <Link className="hover:text-primary" href="/about">
            About
          </Link>
          <Link className="hover:text-primary" href="/pricing">
            Pricing
          </Link>
          <Link className="hover:text-primary" href="/#featured-tuitions">
            Tutors
          </Link>
        </div>
      </div>
    </footer>
  )
}
