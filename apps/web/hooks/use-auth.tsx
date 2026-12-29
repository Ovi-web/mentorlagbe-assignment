"use client"

import * as React from "react"
import { authClient } from "@/lib/auth-client"
import { resolveDashboardRole, type DashboardRole } from "@/lib/dashboard-role"

export type UserRole = DashboardRole
export type UserPlan = "free" | "pro"
export type AccountType = "student" | "mentor"

export interface AuthUser {
  id: string
  name: string
  email: string
  accountType: AccountType
  role: UserRole
  image: string | null
  phoneNumber: string
  bio: string
  plan: UserPlan
}

export interface AuthValue {
  user: AuthUser | null
  loading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession()

  const refresh = React.useCallback(
    () => refetch({ query: { disableCookieCache: true } }),
    [refetch]
  )

  const user = React.useMemo<AuthUser | null>(() => {
    if (!data?.user) return null
    const sessionUser = data.user
    const accountType: AccountType =
      sessionUser.accountType === "mentor" ? "mentor" : "student"
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      accountType,
      role: resolveDashboardRole(sessionUser.role, accountType),
      image: sessionUser.image ?? null,
      phoneNumber: sessionUser.phoneNumber ?? "",
      bio: sessionUser.bio ?? "",
      plan: sessionUser.plan === "pro" ? "pro" : "free",
    }
  }, [data])

  const signOut = React.useCallback(async () => {
    const { error } = await authClient.signOut()
    if (error) {
      throw new Error(error.message ?? "Unable to sign out.")
    }
  }, [])

  const value = React.useMemo(
    () => ({ user, loading: isPending, refresh, signOut }),
    [user, isPending, refresh, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>")
  }
  return ctx
}
