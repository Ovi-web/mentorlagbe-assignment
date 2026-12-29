"use client"

import { usePathname } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteNavbar } from "@/components/site-navbar"

export function SiteChrome({ placement }: { placement: "header" | "footer" }) {
  const pathname = usePathname()
  if (pathname.startsWith("/dashboard")) return null

  return placement === "header" ? <SiteNavbar /> : <SiteFooter />
}
