import { redirect } from "next/navigation"
import { dashboardPath, getDashboardUser } from "@/lib/dashboard-access"

export default async function DashboardPage() {
  const user = await getDashboardUser()
  if (!user) redirect("/sign-in")
  redirect(dashboardPath(user.role))
}
