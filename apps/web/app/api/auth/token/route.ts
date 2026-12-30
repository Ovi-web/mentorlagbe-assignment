import { auth, ensureAuthUserFields } from "@/lib/auth"
import { createBackendToken } from "@/lib/backend-token"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  })
  if (!session) return Response.json({ message: "Please sign in." }, { status: 401 })

  const fields = await ensureAuthUserFields(session.user)
  const token = createBackendToken(session.user, fields)
  if (!token) {
    return Response.json({ message: "Authentication service is not configured." }, { status: 500 })
  }
  return Response.json({ token })
}
