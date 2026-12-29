export type DashboardRole = "student" | "tutor" | "admin"

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "student" || value === "tutor" || value === "admin"
}

export function resolveDashboardRole(
  role: unknown,
  accountType: unknown
): DashboardRole {
  if (isDashboardRole(role)) return role
  return accountType === "mentor" ? "tutor" : "student"
}

export function dashboardPath(role: DashboardRole) {
  return role === "student" ? "/dashboard/students" : `/dashboard/${role}`
}
