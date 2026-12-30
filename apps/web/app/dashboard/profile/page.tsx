import { redirect } from "next/navigation"
import ProfileForm from "@/components/dashboard/profile-form"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardUser } from "@/lib/dashboard-access"

export default async function DashboardProfilePage() {
  const user = await getDashboardUser()
  if (!user) redirect("/sign-in")
  return (
    <DashboardShell user={user}>
      <ProfileForm initialUser={user} />
    </DashboardShell>
  )
}
