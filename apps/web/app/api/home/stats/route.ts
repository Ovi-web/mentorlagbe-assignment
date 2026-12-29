import { db } from "@/lib/auth"

export async function GET() {
  try {
    const [tutors, learners, totalApplications, acceptedApplications] =
      await Promise.all([
        db.collection("users").countDocuments({ role: "tutor" }),
        db.collection("users").countDocuments({ role: "student" }),
        db.collection("applications").countDocuments(),
        db.collection("applications").countDocuments({ status: "accepted" }),
      ])
    const successRate =
      totalApplications === 0
        ? null
        : Math.round((acceptedApplications / totalApplications) * 1000) / 10

    return Response.json(
      { tutors, learners, successRate },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Failed to load homepage statistics.", error)
    return Response.json(
      { message: "Unable to load community statistics." },
      { status: 500 }
    )
  }
}

export const dynamic = "force-dynamic"
