import type { Metadata } from "next"
import { Bricolage_Grotesque, Source_Sans_3 } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/hooks/use-auth"
import { SiteChrome } from "@/components/site-chrome"
import { cn } from "@workspace/ui/lib/utils"

const headingFont = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading-face",
  display: "swap",
})

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "MentorLagbe | Learning that fits your goals",
    template: "%s | MentorLagbe",
  },
  description:
    "Find tutors and mentorship batches that fit your goals, schedule, and subject.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", headingFont.variable, bodyFont.variable)}
    >
      <body suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <SiteChrome placement="header" />
            {children}
            <SiteChrome placement="footer" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
