import type { Metadata } from "next"

import { SiteFooter } from "@/components/site-footer"
import { AboutCallToActionSection } from "@/components/about/call-to-action-section"
import { FaqSection } from "@/components/about/faq-section"
import { AboutHeroSection } from "@/components/about/hero-section"
import { MissionSection } from "@/components/about/mission-section"
import { AboutProcessSection } from "@/components/about/process-section"
import { PrinciplesSection } from "@/components/about/principles-section"

export const metadata: Metadata = {
  title: "Our Story",
}

export default function AboutPage() {
  return (
    <main className="bg-background text-foreground">
      <AboutHeroSection />
      <MissionSection />
      <PrinciplesSection />
      <AboutProcessSection />
      <FaqSection />
      <AboutCallToActionSection />
      <SiteFooter />
    </main>
  )
}
