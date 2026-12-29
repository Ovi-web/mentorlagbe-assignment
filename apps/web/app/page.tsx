import type { Metadata } from "next"

import { SiteFooter } from "@/components/site-footer"
import { CommunityStatsSection } from "@/components/home/community-stats-section"
import { FeaturedTuitionsSection } from "@/components/home/featured-tuitions-section"
import { HomeCallToActionSection } from "@/components/home/call-to-action-section"
import { HomeHeroSection } from "@/components/home/hero-section"
import { HowItWorksSection } from "@/components/home/how-it-works-section"
import { PricingSection } from "@/components/home/pricing-section"
import { SubjectsSection } from "@/components/home/subjects-section"
import { TestimonialsSection } from "@/components/home/testimonials-section"

export const metadata: Metadata = {
  title: "Tutoring & Mentorship | MentorLagbe",
}

export default function Page() {
  return (
    <main className="bg-background text-foreground">
      <HomeHeroSection />
      <CommunityStatsSection />
      <FeaturedTuitionsSection />
      <HowItWorksSection />
      <SubjectsSection />
      <TestimonialsSection />
      <PricingSection />
      <HomeCallToActionSection />
      <SiteFooter />
    </main>
  )
}
