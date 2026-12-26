"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { BrandLogo } from "@/components/brand-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth, type AuthUser } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

const navigationLinks = [
  { label: "Home", href: "/#home" },
  { label: "Browse Tuitions", href: "/#featured-tuitions" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
]

function isActiveLink(href: string, pathname: string) {
  if (href === "/#home") return pathname === "/"
  if (href === "/#featured-tuitions") return pathname.startsWith("/tuitions")
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNavbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, signOut } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState("")

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!isMenuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isMenuOpen])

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
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <nav
        aria-label="Main navigation"
        className="page-container flex h-[72px] items-center justify-between gap-4"
      >
        <Link
          aria-label="MentorLagbe home"
          className="flex w-fit shrink-0 items-center rounded"
          href="/"
        >
          <BrandLogo loading="eager" />
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {navigationLinks.map((link) => {
            const active = isActiveLink(link.href, pathname)
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-[72px] items-center border-b-2 text-base transition-colors",
                  active
                    ? "border-primary font-semibold text-primary"
                    : "border-transparent text-text-muted hover:text-text"
                )}
                href={link.href}
                key={link.label}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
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
          className="lg:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          size="icon"
          variant="secondary"
        >
          {isMenuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
        </Button>
      </nav>

      {isMenuOpen ? (
        <div
          className="border-t border-border bg-surface lg:hidden"
          id="mobile-navigation"
        >
          <div className="page-container flex flex-col gap-1 py-4">
            {navigationLinks.map((link) => {
              const active = isActiveLink(link.href, pathname)
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-3 text-base",
                    active
                      ? "bg-surface-subtle font-semibold text-primary"
                      : "text-text hover:bg-surface-subtle"
                  )}
                  href={link.href}
                  key={link.label}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="mt-3 flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-text">Appearance</span>
                <ThemeToggle />
              </div>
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
      ) : null}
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
        className={cn("flex items-center gap-3", mobile ? "py-2" : "")}
        role="status"
      >
        <span className="skeleton size-8 rounded-full" />
        <span className="skeleton h-5 w-24" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className={cn("flex items-center gap-3", mobile ? "w-full" : "")}>
        <Button
          className={mobile ? "flex-1" : undefined}
          nativeButton={false}
          render={<Link href="/sign-in" onClick={onNavigate} />}
          variant="secondary"
        >
          Sign In
        </Button>
        <Button
          className={mobile ? "flex-1" : undefined}
          nativeButton={false}
          render={<Link href="/sign-up" onClick={onNavigate} />}
        >
          Sign Up
        </Button>
      </div>
    )
  }

  const dashboardHref =
    user.role === "student" ? "/dashboard/students" : `/dashboard/${user.role}`

  return (
    <div
      className={cn(
        "flex items-center gap-3",
        mobile ? "flex-col items-stretch" : ""
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <UserAvatar user={user} />
        <span className="max-w-36 truncate text-base font-medium text-text">
          {user.name}
        </span>
      </div>
      <div className={cn("flex items-center gap-2", mobile && "flex-col")}>
        <Button
          className={mobile ? "w-full" : undefined}
          nativeButton={false}
          onClick={onNavigate}
          render={<Link href={dashboardHref} />}
          variant="secondary"
        >
          Dashboard
        </Button>
        <Button
          className={mobile ? "w-full" : undefined}
          disabled={signingOut}
          onClick={onSignOut}
          variant="ghost"
        >
          {signingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </div>
      {signOutError ? (
        <p className="text-sm font-medium text-danger" role="alert">
          {signOutError}
        </p>
      ) : null}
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
      className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-on-primary"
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
