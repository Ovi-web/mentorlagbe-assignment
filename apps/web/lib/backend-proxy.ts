import { auth, ensureAuthUserFields } from "@/lib/auth"
import { createBackendToken } from "@/lib/backend-token"
import type { DashboardRole } from "@/lib/dashboard-role"

const backendBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.SERVER_API_URL ||
  "http://localhost:5000"

type BackendAccess =
  "public" | "authenticated" | { roles: readonly DashboardRole[] }

function backendAccess(
  method: string,
  pathSegments: string[]
): BackendAccess | null {
  const path = pathSegments.join("/")
  const hasId = pathSegments.length > 1 && Boolean(pathSegments[1])

  if (method === "GET") {
    if (path === "tuitions") return "public"
    if (path === "users/me") return "authenticated"
    if (["users", "payments", "tuitions/admin/all"].includes(path)) {
      return { roles: ["admin"] }
    }
    if (
      ["applications/student/my", "saved-tuitions/student/my"].includes(path)
    ) {
      return { roles: ["student"] }
    }
    if (["applications/tutor/my", "tuitions/tutor/my"].includes(path)) {
      return { roles: ["tutor"] }
    }
  }

  if (method === "POST") {
    if (["applications", "saved-tuitions"].includes(path)) {
      return { roles: ["student"] }
    }
    if (path === "tuitions") return { roles: ["tutor"] }
    if (
      ["payments/create-checkout-session", "payments/verify-session"].includes(
        path
      )
    ) {
      return { roles: ["student", "tutor"] }
    }
  }

  if (method === "PATCH") {
    if (
      pathSegments.length === 3 &&
      pathSegments[0] === "users" &&
      hasId &&
      pathSegments[2] === "role"
    ) {
      return { roles: ["admin"] }
    }
    if (
      pathSegments.length === 3 &&
      pathSegments[0] === "tuitions" &&
      hasId &&
      pathSegments[2] === "approval"
    ) {
      return { roles: ["admin"] }
    }
    if (pathSegments.length === 2 && pathSegments[0] === "tuitions" && hasId) {
      return { roles: ["tutor"] }
    }
    if (
      pathSegments.length === 3 &&
      pathSegments[0] === "applications" &&
      hasId &&
      pathSegments[2] === "status"
    ) {
      return { roles: ["tutor"] }
    }
  }

  if (method === "DELETE") {
    if (
      pathSegments.length === 2 &&
      pathSegments[0] === "saved-tuitions" &&
      hasId
    ) {
      return { roles: ["student"] }
    }
    if (pathSegments.length === 2 && pathSegments[0] === "tuitions" && hasId) {
      return { roles: ["tutor"] }
    }
  }

  return null
}

export async function proxyBackendRequest(
  request: Request,
  pathSegments: string[]
) {
  const path = pathSegments.join("/")
  const access = backendAccess(request.method, pathSegments)

  try {
    if (!access) {
      return Response.json(
        { message: "Backend endpoint not found." },
        { status: 404 }
      )
    }

    const session = await auth.api.getSession({
      headers: request.headers,
      query: { disableCookieCache: true },
    })
    if (!session && access !== "public") {
      return Response.json(
        { message: "Please sign in to continue." },
        { status: 401 }
      )
    }

    const userFields = session ? await ensureAuthUserFields(session.user) : null

    if (
      session &&
      typeof access !== "string" &&
      (!userFields || !access.roles.includes(userFields.role))
    ) {
      return Response.json(
        { message: "You do not have access to this endpoint." },
        { status: 403 }
      )
    }

    let backendToken: string | null = null
    if (session && access !== "public") {
      if (!userFields) {
        return Response.json(
          { message: "Authentication service is unavailable." },
          { status: 500 }
        )
      }
      backendToken = createBackendToken(session.user, userFields)
      if (!backendToken) {
        return Response.json(
          { message: "Authentication service is not configured." },
          { status: 500 }
        )
      }
    }

    if (
      request.method !== "GET" &&
      request.method !== "HEAD" &&
      new URL(request.url).origin !== request.headers.get("origin")
    ) {
      return Response.json(
        { message: "Cross-origin requests are not allowed." },
        { status: 403 }
      )
    }

    const upstreamUrl = new URL(
      pathSegments.map((segment) => encodeURIComponent(segment)).join("/"),
      `${backendBaseUrl.replace(/\/+$/, "")}/`
    )
    upstreamUrl.search = new URL(request.url).search

    const headers = new Headers()
    const cookie = request.headers.get("cookie")
    const contentType = request.headers.get("content-type")
    if (cookie) headers.set("cookie", cookie)
    if (contentType) headers.set("content-type", contentType)
    headers.set("accept", "application/json")
    if (backendToken) headers.set("authorization", `Bearer ${backendToken}`)

    const body =
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : await request.arrayBuffer()

    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    })
    const responseHeaders = new Headers()
    const responseType = upstream.headers.get("content-type")
    if (responseType) responseHeaders.set("content-type", responseType)
    responseHeaders.set("cache-control", "no-store")

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch (error) {
    console.error(`Backend request failed: ${request.method} /${path}`, error)
    return Response.json(
      { message: "The service is temporarily unavailable. Please try again." },
      { status: 502 }
    )
  }
}
