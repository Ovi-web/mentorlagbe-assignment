import { notFound } from "next/navigation"
import StudentSectionContent from "@/components/dashboard/student-section-content"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import TutorSectionContent from "@/components/dashboard/tutor-section-content"
import TutorTuitionDetails from "@/components/dashboard/tutor-tuition-details"
import { requireDashboardRole } from "@/lib/dashboard-access"
import {
  getTutorApplicants,
  getTutorOverview,
  getTutorTuitions,
} from "@/lib/tutor-data"

type Props = {
  params: Promise<{ role: string; section?: string[] }>
}

function recordId(row: Record<string, unknown>) {
  const id = row.id ?? row._id
  return typeof id === "string" || typeof id === "number" ? String(id) : ""
}

export default async function RoleDashboardPage({ params }: Props) {
  const { role, section = [] } = await params

  if (role === "students") {
    const user = await requireDashboardRole("student")
    const selectedSection = section.join("/")
    let studentSection: "overview" | "my-applications" | "saved-tuitions" =
      "overview"
    if (selectedSection === "my-applications") {
      studentSection = "my-applications"
    } else if (selectedSection === "saved-tuitions") {
      studentSection = "saved-tuitions"
    } else if (selectedSection !== "") notFound()
    return (
      <DashboardShell user={user}>
        <StudentSectionContent section={studentSection} />
      </DashboardShell>
    )
  }

  if (role !== "tutor") notFound()

  const user = await requireDashboardRole("tutor")
  const selectedSection = section.join("/")
  if (!selectedSection) {
    const data = await getTutorOverview()
    return (
      <DashboardShell user={user}>
        <TutorSectionContent
          section="overview"
          initialTuitions={data.tuitions}
          initialApplicants={data.applicants}
          initialError={data.error}
          userName={user.name}
          plan={user.plan}
        />
      </DashboardShell>
    )
  }

  if (selectedSection === "post-tuition") {
    const data = await getTutorTuitions()
    return (
      <DashboardShell user={user}>
        <TutorSectionContent
          section="post-tuition"
          initialPostCount={data.error ? null : data.rows.length}
          initialError={data.error}
          userName={user.name}
          plan={user.plan}
        />
      </DashboardShell>
    )
  }

  if (selectedSection === "my-tuitions") {
    const data = await getTutorTuitions()
    return (
      <DashboardShell user={user}>
        <TutorSectionContent
          section="my-tuitions"
          initialTuitions={data.rows}
          initialError={data.error}
          userName={user.name}
          plan={user.plan}
        />
      </DashboardShell>
    )
  }

  if (selectedSection === "applicants") {
    const data = await getTutorApplicants()
    return (
      <DashboardShell user={user}>
        <TutorSectionContent
          section="applicants"
          initialApplicants={data.rows}
          initialError={data.error}
          userName={user.name}
          plan={user.plan}
        />
      </DashboardShell>
    )
  }

  const detailMatch = /^tuitions\/(.+)$/.exec(selectedSection)
  if (detailMatch) {
    const data = await getTutorTuitions()
    const tuition =
      data.rows.find((row) => recordId(row) === detailMatch[1]) ?? null
    const loadError =
      data.error ||
      (!tuition
        ? "This tuition post could not be found or is no longer available."
        : "")
    return (
      <DashboardShell user={user}>
        <TutorTuitionDetails
          tuition={tuition}
          mentorEmail={user.email}
          loadError={loadError}
        />
      </DashboardShell>
    )
  }

  notFound()
}
