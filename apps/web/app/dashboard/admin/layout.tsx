import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireDashboardRole } from "@/lib/dashboard-access"

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requireDashboardRole("admin")
  return <DashboardShell user={user}>{children}</DashboardShell>
}
