import type { Metadata } from "next"

import { SiteFooter } from "@/components/site-footer"
import { PricingSection } from "@/components/home/pricing-section"

export const metadata: Metadata = {
  title: "Plans & Pricing",
  description: "Compare MentorLagbe plans for tutors and students.",
}

export default function PricingPage() {
  return (
    <main className="bg-background text-foreground">
      <PricingSection standalone />
      <SiteFooter />
    </main>
  )
}
