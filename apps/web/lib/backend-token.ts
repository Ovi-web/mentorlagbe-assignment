import jwt from "jsonwebtoken"
import type { AuthUserFields } from "@/lib/auth"

type TokenUser = {
  id: string
  email: string
  name: string
}

type TokenFields = Pick<AuthUserFields, "role" | "plan">

export function createBackendToken(
  user: TokenUser,
  fields: TokenFields
): string | null {
  const secret = process.env.JWT_SECRET ?? process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) return null

  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: fields.role,
      plan: fields.plan,
    },
    secret,
    { algorithm: "HS256", expiresIn: "1h" }
  )
}
