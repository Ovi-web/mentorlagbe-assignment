import { getLatestApprovedTuitions } from "@/lib/tuition-data"

export async function GET() {
  try {
    const tuitions = await getLatestApprovedTuitions()
    return Response.json(tuitions, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Failed to load featured tuitions.", error)
    return Response.json(
      { message: "Unable to load approved tuitions. Please try again." },
      { status: 500 }
    )
  }
}

export const dynamic = "force-dynamic"
