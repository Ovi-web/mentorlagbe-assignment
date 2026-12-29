"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Menu, Moon, Sun, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { BrandLogo } from "@/components/brand-logo"
import { useAuth, type AuthUser } from "@/hooks/use-auth"

const navigationLinks = [
  { label: "Home", href: "/#home" },
  { label: "Explore Tutors", href: "/tuitions" },
  { label: "Mentorship Cohorts", href: "/#how-it-works" },
  { label: "Live Requests", href: "/#featured-tuitions" },
  { label: "Success Stories", href: "/#about" },
  { label: "About", href: "/about" },
]

const linkClassName =
  "text-sm font-medium text-muted-foreground transition-colors hover:text-brand"

export function SiteNavbar() {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const { user, loading, signOut } = useAuth()
  const [isMounted, setIsMounted] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState("")
  const isDark = resolvedTheme === "dark"

  useEffect(() => {
    setIsMounted(true)
  }, [])

  function toggleTheme() {
    setTheme(isDark ? "light" : "dark")
  }

  async function handleSignOut() {
    setIsSigningOut(true)
    setSignOutError("")

    try {
      await signOut()
      setIsMenuOpen(false)
      router.replace("/")
      router.refresh()
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Unable to sign out."
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 text-foreground shadow-[0_1px_0_color-mix(in_srgb,var(--brand)_8%,transparent)] backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto] items-center px-5 sm:px-7 lg:grid-cols-[auto_1fr_auto]"
      >
        <Link
          aria-label="MentorLagbe home"
          className="flex w-fit items-center"
          href="/"
        >
          <BrandLogo
            className="h-9 w-[145px] object-contain"
            loading="eager"
          />
        </Link>

        <div className="hidden items-center justify-center gap-4 xl:gap-5 lg:flex">
          {navigationLinks.map((link) => (
            <Link
              className={`${linkClassName} whitespace-nowrap text-xs`}
              href={link.href}
              key={link.label}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          <Button
            aria-label={
              isMounted
                ? `Switch to ${isDark ? "light" : "dark"} mode`
                : "Toggle color theme"
            }
            className="h-9 w-9 rounded-lg border-border bg-card/90 text-brand hover:bg-brand/15 hover:text-brand"
            onClick={toggleTheme}
            size="icon"
            variant="outline"
          >
            {isMounted && isDark ? (
              <Sun aria-hidden="true" />
            ) : (
              <Moon aria-hidden="true" />
            )}
          </Button>
          <AccountActions
            loading={loading}
            onSignOut={handleSignOut}
            signOutError={signOutError}
            signingOut={isSigningOut}
            user={user}
          />
        </div>

        <Button
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="justify-self-end border-border bg-muted text-foreground hover:bg-brand/15 hover:text-brand lg:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          size="icon"
          variant="outline"
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </nav>

      {isMenuOpen && (
        <div
          className="border-t border-border bg-background px-5 py-5 lg:hidden"
          id="mobile-navigation"
        >
          <div className="mx-auto flex max-w-[1520px] flex-col gap-5">
            {navigationLinks.map((link) => (
              <Link
                className={linkClassName}
                href={link.href}
                key={link.label}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <Button
                aria-label={
                  isMounted
                    ? `Switch to ${isDark ? "light" : "dark"} mode`
                    : "Toggle color theme"
                }
                className="h-10 w-10 border-border bg-muted text-brand hover:bg-brand/15 hover:text-brand"
                onClick={toggleTheme}
                size="icon"
                variant="outline"
              >
                {isMounted && isDark ? (
                  <Sun aria-hidden="true" />
                ) : (
                  <Moon aria-hidden="true" />
                )}
              </Button>
              <AccountActions
                loading={loading}
                onNavigate={() => setIsMenuOpen(false)}
                onSignOut={handleSignOut}
                signOutError={signOutError}
                signingOut={isSigningOut}
                user={user}
                mobile
              />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function AccountActions({
  loading,
  onNavigate,
  onSignOut,
  signOutError,
  signingOut,
  user,
  mobile = false,
}: {
  loading: boolean
  onNavigate?: () => void
  onSignOut: () => void
  signOutError: string
  signingOut: boolean
  user: AuthUser | null
  mobile?: boolean
}) {
  if (loading) {
    return (
      <div
        aria-label="Checking account"
        aria-busy="true"
        className={`flex items-center gap-3 ${mobile ? "py-2" : ""}`}
        role="status"
      >
        <span className="size-8 animate-pulse rounded-full bg-muted" />
        <span className="h-4 w-24 animate-pulse rounded bg-muted" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className={`flex items-center gap-3 ${mobile ? "w-full" : ""}`}>
        <Button
          className="h-9 px-3 text-xs text-foreground hover:bg-brand/15 hover:text-brand"
          nativeButton={false}
          render={<Link href="/sign-in" onClick={onNavigate} />}
          variant="ghost"
        >
          Sign In
        </Button>
        <Button
          className={`h-9 rounded-lg bg-brand px-4 text-xs font-medium text-primary-foreground hover:bg-brand/85 ${mobile ? "ml-auto" : ""}`}
          nativeButton={false}
          render={<Link href="/sign-up" onClick={onNavigate} />}
        >
          Get Started
        </Button>
      </div>
    )
  }

  const dashboardHref =
    user.role === "student" ? "/dashboard/students" : `/dashboard/${user.role}`

  return (
    <div
      className={`flex items-center gap-3 ${mobile ? "flex-col items-stretch" : ""}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <UserAvatar user={user} />
        <span className="max-w-36 truncate text-sm font-medium">
          {user.name}
        </span>
      </div>
      <Link
        className={`inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-brand/15 hover:text-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${mobile ? "w-full" : ""}`}
        onClick={onNavigate}
        href={dashboardHref}
      >
        Dashboard
      </Link>
      <Button
        className={mobile ? "w-full" : ""}
        disabled={signingOut}
        onClick={onSignOut}
        variant="ghost"
      >
        {signingOut ? "Signing out..." : "Sign Out"}
      </Button>
      {signOutError && (
        <p className="text-sm text-destructive" role="alert">
          {signOutError}
        </p>
      )}
    </div>
  )
}

function UserAvatar({ user }: { user: AuthUser }) {
  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase() || "U"

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/15 text-xs font-semibold text-brand"
    >
      {user.image ? (
        <Image
          alt=""
          className="size-full object-cover"
          height={32}
          src={user.image}
          unoptimized
          width={32}
        />
      ) : (
        initials
      )}
    </span>
  )
}
