import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth, ensureAuthUserFields } from "@/lib/auth"
import {
  dashboardPath,
  resolveDashboardRole,
  type DashboardRole,
} from "@/lib/dashboard-role"

export { dashboardPath }
export type { DashboardRole }

export interface DashboardUser {
  id: string
  name: string
  email: string
  image: string | null
  role: DashboardRole
  plan: "free" | "pro"
  phoneNumber: string
  bio: string
}

export async function getDashboardUser(): Promise<DashboardUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  })
  if (!session) return null

  const fields = await ensureAuthUserFields(session.user)
  const role = resolveDashboardRole(fields.role, fields.accountType)

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? null,
    role,
    plan: fields.plan,
    phoneNumber: fields.phoneNumber,
    bio: fields.bio,
  }
}

export async function requireDashboardRole(role: DashboardRole) {
  const user = await getDashboardUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (user.role !== role) {
    redirect(`${dashboardPath(user.role)}?notice=role-access-denied`)
  }

  return user
}
