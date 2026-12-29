import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { resolveDashboardRole, type DashboardRole } from "@/lib/dashboard-role"

const secret = process.env.BETTER_AUTH_SECRET

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET must be configured for authentication.")
}

const mongoUri = process.env.MONGODB_URI

if (!mongoUri) {
  throw new Error(
    "MONGODB_URI must be configured in apps/web/.env.local (see .env.example)."
  )
}

const mongoClient = new MongoClient(mongoUri, {
  serverSelectionTimeoutMS: 5000,
})
export const db = mongoClient.db(process.env.MONGODB_DB ?? "mentorlagbe")
const googleCredentials =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      }
    : undefined

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret,
  database: mongodbAdapter(db, {
    client: mongoClient,
    transaction: false,
  }),
  session: {
    storeSessionInDatabase: true,
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role === "admin") return

          const role = user.accountType === "mentor" ? "tutor" : "student"
          if (user.role === role) return

          return { data: { ...user, role } }
        },
      },
    },
  },
  user: {
    additionalFields: {
      accountType: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: true,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: false,
      },
      plan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      phoneNumber: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
      },
    },
  },
  ...(googleCredentials
    ? {
        socialProviders: {
          google: googleCredentials,
        },
      }
    : {}),
})

export interface AuthUserFields {
  accountType: "student" | "mentor"
  role: DashboardRole
  plan: "free" | "pro"
  phoneNumber: string
  bio: string
}

export async function ensureAuthUserFields(user: {
  id: string
  accountType?: string | null
  role?: string | null
  plan?: string | null
  phoneNumber?: string | null
  bio?: string | null
}): Promise<AuthUserFields> {
  const accountType = user.accountType === "mentor" ? "mentor" : "student"
  const role = resolveDashboardRole(user.role, accountType)
  const fields: AuthUserFields = {
    accountType,
    role,
    plan: user.plan === "pro" ? "pro" : "free",
    phoneNumber: user.phoneNumber ?? "",
    bio: user.bio ?? "",
  }
  const updates: Partial<AuthUserFields> = {}
  if (user.accountType !== fields.accountType) {
    updates.accountType = fields.accountType
  }
  if (user.role !== fields.role) updates.role = fields.role
  if (user.plan !== fields.plan) updates.plan = fields.plan
  if (user.phoneNumber !== fields.phoneNumber) {
    updates.phoneNumber = fields.phoneNumber
  }
  if (user.bio !== fields.bio) updates.bio = fields.bio

  if (Object.keys(updates).length) {
    const context = await auth.$context
    await context.internalAdapter.updateUser(user.id, updates)
  }

  return fields
}
