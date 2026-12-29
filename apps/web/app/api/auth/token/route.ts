import jwt from "jsonwebtoken"
import { auth, ensureAuthUserFields } from "@/lib/auth"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  })
  if (!session) return Response.json({ message: "Please sign in." }, { status: 401 })

  const secret = process.env.JWT_SECRET ?? process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) {
    return Response.json({ message: "Authentication service is not configured." }, { status: 500 })
  }
  const fields = await ensureAuthUserFields(session.user)
  const token = jwt.sign(
    {
      sub: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: fields.role,
      plan: fields.plan,
    },
    secret,
    { algorithm: "HS256", expiresIn: "1h" },
  )
  return Response.json({ token })
}
