"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, GraduationCap, Users } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

type Audience = "tutors" | "students"

type Plan = {
  name: string
  badge: string
  description: string
  price: string
  features: string[]
}

type FeatureRow = {
  feature: string
  free: string
  pro: string
}

const pricing = {
  tutors: {
    free: {
      name: "Free Tutor",
      badge: "Free forever",
      description:
        "Essential tools to test the platform and publish your first tuition posts.",
      price: "$0",
      features: [
        "Up to 2 tuition posts",
        "Standard tutor profile and bio",
        "Student application alerts",
        "Standard support",
      ],
    },
    pro: {
      name: "Pro Tutor",
      badge: "PRO",
      description:
        "Reach more learners with verified credentials and prioritized listings.",
      price: "$15",
      features: [
        "Unlimited tuition posts",
        "Verified PRO badge",
        "Featured search and homepage listings",
        "24/7 priority tutor support",
      ],
    },
    features: [
      {
        feature: "Tuition post limit",
        free: "2 tuitions",
        pro: "Unlimited",
      },
      {
        feature: "Student bookmark limit",
        free: "5 bookmarks",
        pro: "Unlimited",
      },
      {
        feature: "Verified PRO badge",
        free: "Not included",
        pro: "Included",
      },
      {
        feature: "Search ranking priority",
        free: "Standard",
        pro: "High priority",
      },
      {
        feature: "Application response visibility",
        free: "Standard",
        pro: "Instant alerts",
      },
      {
        feature: "Customer support",
        free: "Standard email",
        pro: "24/7 priority support",
      },
    ],
  },
  students: {
    free: {
      name: "Free Student",
      badge: "Free forever",
      description:
        "Explore tutors, save promising profiles, and find your learning fit.",
      price: "$0",
      features: [
        "Browse tutor profiles",
        "Save up to 5 bookmarks",
        "Standard application updates",
        "Standard support",
      ],
    },
    pro: {
      name: "Pro Student",
      badge: "PRO",
      description:
        "Find the right tutor sooner with unlimited saves and faster updates.",
      price: "$10",
      features: [
        "Unlimited bookmarks",
        "Priority tutor search",
        "Instant application alerts",
        "24/7 priority student support",
      ],
    },
    features: [
      {
        feature: "Tutor bookmarks",
        free: "5 bookmarks",
        pro: "Unlimited",
      },
      {
        feature: "Tutor search priority",
        free: "Standard",
        pro: "High priority",
      },
      {
        feature: "Verified PRO tutor profiles",
        free: "Browse profiles",
        pro: "Priority access",
      },
      {
        feature: "Application response visibility",
        free: "Standard",
        pro: "Instant alerts",
      },
      {
        feature: "Saved learning matches",
        free: "Up to 5",
        pro: "Unlimited",
      },
      {
        feature: "Customer support",
        free: "Standard email",
        pro: "24/7 priority support",
      },
    ],
  },
} satisfies Record<
  Audience,
  {
    free: Plan
    pro: Plan
    features: FeatureRow[]
  }
>

export function PricingSection({
  standalone = false,
}: {
  standalone?: boolean
}) {
  const [audience, setAudience] = useState<Audience>("tutors")
  const currentPricing = pricing[audience]
  const Title = standalone ? "h1" : "h2"

  return (
    <section
      aria-labelledby="pricing-title"
      className="scroll-mt-24 border-y border-border/80 bg-gradient-to-b from-muted/45 via-background to-muted/30 px-5 py-12 sm:px-7 sm:py-14 lg:px-8"
      id="pricing"
    >
      <div className="mx-auto max-w-[1120px]">
        <header className="mx-auto max-w-2xl text-center">
          <p className="mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
            MEMBERSHIP PLANS
          </p>
          <Title
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            id="pricing-title"
          >
            Simple, affordable pricing for everyone
          </Title>
          <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
            Choose a plan that fits your learning journey and goals.
          </p>
        </header>

        <div className="mt-5 flex justify-center">
          <div
            aria-label="Choose who you are pricing for"
            className="inline-flex rounded-xl border border-border bg-card p-1"
            role="group"
          >
            <button
              aria-pressed={audience === "tutors"}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                audience === "tutors"
                  ? "bg-brand text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setAudience("tutors")}
              type="button"
            >
              <GraduationCap aria-hidden="true" className="size-4" />
              For tutors
            </button>
            <button
              aria-pressed={audience === "students"}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                audience === "students"
                  ? "bg-brand text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setAudience("students")}
              type="button"
            >
              <Users aria-hidden="true" className="size-4" />
              For students
            </button>
          </div>
        </div>

        <div className="mx-auto mt-7 grid max-w-4xl gap-4 md:grid-cols-2">
          <PricingCard plan={currentPricing.free} />
          <PricingCard plan={currentPricing.pro} recommended />
        </div>

        <section
          aria-labelledby="feature-matrix-title"
          className="mt-10 border-t border-border/80 pt-7"
        >
          <header className="text-center">
            <h2
              className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
              id="feature-matrix-title"
            >
              See what each plan includes
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A side-by-side look at what each plan includes.
            </p>
          </header>

          <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead className="bg-muted/70">
                <tr>
                  <th
                    className="px-5 py-4 text-xs font-bold tracking-wide text-foreground"
                    scope="col"
                  >
                    Feature
                  </th>
                  <th
                    className="px-5 py-4 text-xs font-bold tracking-wide text-foreground"
                    scope="col"
                  >
                    Free tier
                  </th>
                  <th
                    className="px-5 py-4 text-xs font-bold tracking-wide text-brand"
                    scope="col"
                  >
                    PRO tier
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPricing.features.map((feature) => (
                  <tr
                    className="border-t border-border transition-colors hover:bg-brand/5"
                    key={feature.feature}
                  >
                    <th
                      className="px-5 py-4 font-medium text-foreground"
                      scope="row"
                    >
                      {feature.feature}
                    </th>
                    <td className="px-5 py-4 text-muted-foreground">
                      {feature.free}
                    </td>
                    <td className="px-5 py-4 font-semibold text-brand">
                      {feature.pro}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  )
}

function PricingCard({
  plan,
  recommended = false,
}: {
  plan: Plan
  recommended?: boolean
}) {
  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl border bg-card/90 p-6 shadow-[0_28px_70px_-52px_rgba(167,139,250,0.28)] transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${
        recommended
          ? "border-brand/70 shadow-xl shadow-brand/10"
          : "border-border/80"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3 right-6 rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground">
          RECOMMENDED
        </span>
      )}
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            recommended
              ? "border-brand/25 bg-brand/10 text-brand"
              : "border-border text-muted-foreground"
          }`}
        >
          {plan.badge}
        </span>
      </div>
      <p className="mt-3 min-h-12 text-sm leading-6 text-muted-foreground">
        {plan.description}
      </p>
      <p className="mt-5">
        <span
          className={`text-4xl font-extrabold tracking-tight ${
            recommended ? "text-brand" : "text-foreground"
          }`}
        >
          {plan.price}
        </span>
        <span className="ml-2 text-sm font-medium text-muted-foreground">
          / month
        </span>
      </p>
      <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-5">
        {plan.features.map((feature) => (
          <li
            className="flex items-start gap-2.5 text-sm text-muted-foreground"
            key={feature}
          >
            <Check
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-brand"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Button
        className={`mt-6 h-auto min-h-12 w-full px-5 py-3 text-center leading-5 font-semibold whitespace-normal ${
          recommended
            ? "bg-brand text-primary-foreground hover:bg-brand/85"
            : "border-border bg-card text-foreground hover:bg-brand/10 hover:text-brand"
        }`}
        nativeButton={false}
        render={<Link href="/sign-up" />}
        variant={recommended ? "default" : "outline"}
      >
        {recommended ? "Upgrade now" : "Get started"}
        {recommended && <ArrowRight aria-hidden="true" />}
      </Button>
    </article>
  )
}
