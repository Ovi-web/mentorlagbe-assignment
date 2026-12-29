import "dotenv/config"
import cors from "cors"
import express, { type NextFunction, type Request, type Response } from "express"
import jwt from "jsonwebtoken"
import { MongoClient, ObjectId, type Db } from "mongodb"
import Stripe from "stripe"

type Role = "student" | "tutor" | "admin"
type JwtClaims = { sub: string; email: string; name: string; role: Role; plan: "free" | "pro" }

const port = Number(process.env.PORT ?? 5000)
const mongoUri = process.env.MONGODB_URI
const jwtSecret = process.env.JWT_SECRET ?? process.env.BETTER_AUTH_SECRET
if (!mongoUri) throw new Error("MONGODB_URI is required")
if (!jwtSecret || jwtSecret.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters")

const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 })
let db: Db
const app = express()

app.set("trust proxy", 1)
app.use(cors({
  origin(origin, callback) {
    const allowed = (process.env.CLIENT_URL ?? "http://localhost:3000").split(",").map((v) => v.trim())
    if (!origin || allowed.includes(origin)) callback(null, true)
    else callback(new Error("Origin not allowed"))
  },
  credentials: true,
}))

async function connect() {
  if (db) return db
  await client.connect()
  db = client.db(process.env.MONGODB_DB ?? "mentorlagbe")
  await db.collection("applications").createIndex(
    { tuitionId: 1, studentEmail: 1 },
    { unique: true, name: "unique_tuition_student_application" },
  )
  await db.collection("payments").createIndex(
    { stripeSessionId: 1 },
    { unique: true, sparse: true, name: "unique_stripe_session" },
  )
  await db.collection("tuitions").createIndex({ approvalStatus: 1, isActive: 1, createdAt: -1 })
  return db
}

function asyncRoute(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next)
}

function verifyToken(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Please sign in." })
  try {
    const claims = jwt.verify(header.slice(7), jwtSecret!, { algorithms: ["HS256"] }) as JwtClaims
    if (!claims.sub || !claims.email) throw new Error("Invalid claims")
    ;(req as Request & { auth: JwtClaims }).auth = claims
    next()
  } catch {
    res.status(401).json({ message: "Your session is invalid or expired." })
  }
}

function verifyRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const claims = (req as Request & { auth: JwtClaims }).auth
    if (!claims || !roles.includes(claims.role)) return res.status(403).json({ message: "Forbidden." })
    next()
  }
}

const verifyStudent = verifyRole("student")
const verifyTutor = verifyRole("tutor")
const verifyAdmin = verifyRole("admin")

function auth(req: Request): JwtClaims {
  return (req as Request & { auth: JwtClaims }).auth
}

function objectId(id: string) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null
}

function param(req: Request, name: string) {
  const value = req.params[name]
  return Array.isArray(value) ? value[0] : value
}

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null

app.post("/payments/webhook", express.raw({ type: "application/json" }), asyncRoute(async (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).json({ message: "Stripe is not configured." })
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"] as string,
      process.env.STRIPE_WEBHOOK_SECRET,
    )
  } catch (error) {
    return res.status(400).json({ message: error instanceof Error ? error.message : "Invalid signature." })
  }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session
    if (session.payment_status !== "paid") return res.json({ received: true })
    const database = await connect()
    const userEmail = session.customer_details?.email ?? session.metadata?.userEmail
    const userName = session.metadata?.userName ?? ""
    const userRole = (session.metadata?.userRole ?? "student") as Role
    const planName = session.metadata?.planName ?? (userRole === "tutor" ? "Tutor Pro" : "Student Pro")
    const amount = (session.amount_total ?? 0) / 100
    const currency = (session.currency ?? "usd").toUpperCase()
    await database.collection("payments").updateOne(
      { stripeSessionId: session.id },
      { $setOnInsert: {
        userEmail, userName, userRole, planName, amount, currency,
        transactionId: session.payment_intent ? String(session.payment_intent) : session.id,
        stripeSessionId: session.id, paymentStatus: "paid", paidAt: new Date(),
      } },
      { upsert: true },
    )
    if (userEmail) await database.collection("users").updateOne(
      { email: userEmail },
      { $set: { plan: "pro" } },
    )
  }
  res.json({ received: true })
}))

app.use(express.json({ limit: "1mb" }))

app.get("/health", (_req, res) => res.json({ ok: true }))

app.get("/tuitions", asyncRoute(async (req, res) => {
  const database = await connect()
  const { search = "", q = "", subject = "", classLevel = "", mode = "", page = "1", limit = "12" } = req.query
  const pageNumber = Math.max(1, Number(page) || 1)
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 12))
  const term = String(search || q).trim()
  const filter: Record<string, unknown> = { approvalStatus: "approved", isActive: true }
  if (term) filter.$or = [
    { title: { $regex: term, $options: "i" } },
    { subject: { $regex: term, $options: "i" } },
  ]
  if (subject) filter.subject = String(subject)
  if (classLevel) filter.classLevel = String(classLevel)
  if (mode) filter.mode = String(mode)
  const [items, total] = await Promise.all([
    database.collection("tuitions").find(filter).sort({ createdAt: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize).toArray(),
    database.collection("tuitions").countDocuments(filter),
  ])
  res.json({ items, page: pageNumber, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) })
}))

app.get("/tuitions/:id", asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id) return res.status(404).json({ message: "Tuition not found." })
  const tuition = await (await connect()).collection("tuitions").findOne({ _id: id, approvalStatus: "approved", isActive: true })
  if (!tuition) return res.status(404).json({ message: "Tuition not found." })
  res.json(tuition)
}))

app.get("/users/me", verifyToken, asyncRoute(async (req, res) => {
  const claims = auth(req)
  const database = await connect()
  const user = await database.collection("users").findOne({ email: claims.email })
  if (!user) return res.status(404).json({ message: "User not found." })
  res.json({ ...user, role: claims.role, plan: user.plan === "pro" ? "pro" : "free" })
}))

app.patch("/users/me", verifyToken, asyncRoute(async (req, res) => {
  const claims = auth(req)
  const { name, phone, bio, image } = req.body as Record<string, unknown>
  const updates: Record<string, unknown> = {}
  if (typeof name === "string" && name.trim()) updates.name = name.trim()
  if (typeof phone === "string") updates.phone = phone
  if (typeof bio === "string") updates.bio = bio
  if (typeof image === "string") updates.image = image
  await (await connect()).collection("users").updateOne({ email: claims.email }, { $set: updates })
  res.json({ updated: true })
}))

app.get("/applications/student/my", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const rows = await (await connect()).collection("applications").find({ studentEmail: auth(req).email }).sort({ appliedAt: -1 }).toArray()
  res.json(rows)
}))

app.post("/applications", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const claims = auth(req)
  const tuitionId = String(req.body.tuitionId ?? "")
  const id = objectId(tuitionId)
  if (!id) return res.status(400).json({ message: "Invalid tuition." })
  const database = await connect()
  const tuition = await database.collection("tuitions").findOne({ _id: id, approvalStatus: "approved", isActive: true })
  if (!tuition) return res.status(404).json({ message: "This tuition is not available." })
  const preferredSchedule = String(req.body.preferredSchedule ?? "").trim()
  const studentPhone = String(req.body.studentPhone ?? "").trim()
  if (!studentPhone || !preferredSchedule) return res.status(400).json({ message: "Phone and preferred schedule are required." })
  try {
    const result = await database.collection("applications").insertOne({
      tuitionId: String(tuition._id),
      tuitionTitle: tuition.title,
      subject: tuition.subject,
      monthlyFee: tuition.monthlyFee,
      tutorEmail: tuition.tutorEmail,
      studentName: claims.name,
      studentEmail: claims.email,
      studentPhone,
      preferredSchedule,
      studentNote: String(req.body.studentNote ?? "").trim(),
      status: "pending",
      appliedAt: new Date(),
    })
    res.status(201).json({ _id: result.insertedId, message: "Application submitted." })
  } catch (error: unknown) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return res.status(409).json({ message: "You have already applied to this tuition." })
    }
    throw error
  }
}))

app.post("/tuitions/:id/reviews", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const tuitionId = param(req, "id") ?? ""
  const id = objectId(tuitionId)
  const rating = Number(req.body.rating)
  const comment = String(req.body.comment ?? "").trim()
  if (!id || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be a whole number from 1 to 5." })
  }
  const database = await connect()
  const accepted = await database.collection("applications").findOne({
    tuitionId,
    studentEmail: auth(req).email,
    status: "accepted",
  })
  if (!accepted) return res.status(403).json({ message: "Only accepted students can review this tuition." })
  const tuition = await database.collection("tuitions").findOne({ _id: id })
  const reviews = Array.isArray(tuition?.reviews) ? tuition.reviews : []
  await database.collection("tuitions").updateOne(
    { _id: id },
    { $set: {
      reviews: [...reviews, {
        studentEmail: auth(req).email,
        studentName: auth(req).name,
        rating,
        comment,
        createdAt: new Date(),
      }],
    } },
  )
  res.status(201).json({ reviewed: true })
}))

app.delete("/applications/:id", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id) return res.status(404).json({ message: "Application not found." })
  const database = await connect()
  const result = await database.collection("applications").deleteOne({ _id: id, studentEmail: auth(req).email, status: "pending" })
  if (!result.deletedCount) return res.status(400).json({ message: "Only pending applications can be cancelled." })
  res.json({ cancelled: true })
}))

app.get("/tuitions/tutor/my", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const rows = await (await connect()).collection("tuitions").find({ tutorEmail: auth(req).email }).sort({ createdAt: -1 }).toArray()
  res.json(rows)
}))

app.post("/tuitions", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const claims = auth(req)
  const required = ["title", "subject", "classLevel", "mode", "monthlyFee", "daysPerWeek", "description"]
  if (required.some((key) => req.body[key] === undefined || req.body[key] === "")) {
    return res.status(400).json({ message: "All required tuition fields must be provided." })
  }
  if (!["Online", "Offline"].includes(req.body.mode)) return res.status(400).json({ message: "Invalid tuition mode." })
  const database = await connect()
  if (claims.plan !== "pro") {
    const count = await database.collection("tuitions").countDocuments({ tutorEmail: claims.email })
    if (count >= 2) return res.status(403).json({ message: "Free tutors can post at most 2 tuitions." })
  }
  const result = await database.collection("tuitions").insertOne({
    title: String(req.body.title).trim(),
    subject: String(req.body.subject).trim(),
    classLevel: String(req.body.classLevel).trim(),
    mode: req.body.mode,
    location: String(req.body.location ?? "").trim(),
    monthlyFee: Number(req.body.monthlyFee),
    daysPerWeek: Number(req.body.daysPerWeek),
    bannerImage: String(req.body.bannerImage ?? "").trim(),
    description: String(req.body.description).trim(),
    tutorName: claims.name,
    tutorEmail: claims.email,
    approvalStatus: "pending",
    isActive: true,
    createdAt: new Date(),
  })
  res.status(201).json({ _id: result.insertedId })
}))

app.patch("/tuitions/:id", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id) return res.status(404).json({ message: "Tuition not found." })
  const database = await connect()
  const allowed = ["title", "subject", "classLevel", "mode", "location", "monthlyFee", "daysPerWeek", "bannerImage", "description", "isActive"]
  const updates: Record<string, unknown> = {}
  for (const key of allowed) if (key in req.body) updates[key] = req.body[key]
  const result = await database.collection("tuitions").updateOne({ _id: id, tutorEmail: auth(req).email }, { $set: updates })
  if (!result.matchedCount) return res.status(404).json({ message: "Tuition not found." })
  res.json({ updated: true })
}))

app.delete("/tuitions/:id", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id) return res.status(404).json({ message: "Tuition not found." })
  const result = await (await connect()).collection("tuitions").deleteOne({ _id: id, tutorEmail: auth(req).email })
  if (!result.deletedCount) return res.status(404).json({ message: "Tuition not found." })
  res.json({ deleted: true })
}))

app.get("/applications/tutor/my", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const database = await connect()
  const tuitions = await database.collection("tuitions").find({ tutorEmail: auth(req).email }).project({ _id: 1 }).toArray()
  const tuitionIds = tuitions.map((tuition) => String(tuition._id))
  const rows = await database.collection("applications").find({ tuitionId: { $in: tuitionIds } }).sort({ appliedAt: -1 }).toArray()
  res.json(rows)
}))

app.patch("/applications/:id/status", verifyToken, verifyTutor, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  const status = req.body.status
  if (!id || !["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid application status." })
  const database = await connect()
  const application = await database.collection("applications").findOne({ _id: id })
  if (!application || application.tutorEmail !== auth(req).email) return res.status(404).json({ message: "Application not found." })
  await database.collection("applications").updateOne({ _id: id }, { $set: { status } })
  res.json({ updated: true })
}))

app.get("/saved-tuitions/student/my", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const database = await connect()
  const user = await database.collection("users").findOne({ email: auth(req).email })
  const ids = Array.isArray(user?.bookmarks) ? user.bookmarks.map(String) : []
  if (!ids.length) return res.json([])
  const objectIds = ids.map(objectId).filter((id): id is ObjectId => id !== null)
  const rows = await database.collection("tuitions").find({ _id: { $in: objectIds } }).toArray()
  res.json(rows)
}))

app.post("/saved-tuitions", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const tuitionId = String(req.body.tuitionId ?? "")
  const id = objectId(tuitionId)
  if (!id) return res.status(400).json({ message: "Invalid tuition." })
  const database = await connect()
  const tuition = await database.collection("tuitions").findOne({ _id: id, approvalStatus: "approved", isActive: true })
  if (!tuition) return res.status(404).json({ message: "Tuition not found." })
  const claims = auth(req)
  const user = await database.collection("users").findOne({ email: claims.email })
  const bookmarks = Array.isArray(user?.bookmarks) ? user.bookmarks.map(String) : []
  if (bookmarks.includes(tuitionId)) return res.status(409).json({ message: "Already saved." })
  if (user?.plan !== "pro" && bookmarks.length >= 5) return res.status(403).json({ message: "Free students can save at most 5 tuitions." })
  await database.collection("users").updateOne({ email: claims.email }, { $addToSet: { bookmarks: tuitionId } })
  res.status(201).json({ saved: true })
}))

app.delete("/saved-tuitions/:id", verifyToken, verifyStudent, asyncRoute(async (req, res) => {
  const database = await connect()
  const tuitionId = param(req, "id") ?? ""
  const user = await database.collection("users").findOne({ email: auth(req).email })
  const bookmarks = Array.isArray(user?.bookmarks) ? user.bookmarks.map(String).filter((id) => id !== tuitionId) : []
  await database.collection("users").updateOne({ email: auth(req).email }, { $set: { bookmarks } })
  res.json({ removed: true })
}))

app.get("/tuitions/admin/all", verifyToken, verifyAdmin, asyncRoute(async (_req, res) => {
  const rows = await (await connect()).collection("tuitions").find({}).sort({ createdAt: -1 }).toArray()
  res.json(rows)
}))

app.patch("/tuitions/:id/approval", verifyToken, verifyAdmin, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id || !["approved", "rejected"].includes(req.body.approvalStatus)) {
    return res.status(400).json({ message: "Invalid approval status." })
  }
  const result = await (await connect()).collection("tuitions").updateOne(
    { _id: id },
    { $set: { approvalStatus: req.body.approvalStatus } },
  )
  if (!result.matchedCount) return res.status(404).json({ message: "Tuition not found." })
  res.json({ updated: true })
}))

app.get("/users", verifyToken, verifyAdmin, asyncRoute(async (_req, res) => {
  const rows = await (await connect()).collection("users").find({}).sort({ createdAt: -1 }).toArray()
  res.json(rows)
}))

app.patch("/users/:id/role", verifyToken, verifyAdmin, asyncRoute(async (req, res) => {
  const id = objectId(param(req, "id") ?? "")
  if (!id || !["student", "tutor", "admin"].includes(req.body.role)) return res.status(400).json({ message: "Invalid role." })
  const result = await (await connect()).collection("users").updateOne({ _id: id }, { $set: { role: req.body.role } })
  if (!result.matchedCount) return res.status(404).json({ message: "User not found." })
  res.json({ updated: true })
}))

app.get("/payments", verifyToken, verifyAdmin, asyncRoute(async (_req, res) => {
  const rows = await (await connect()).collection("payments").find({}).sort({ paidAt: -1 }).toArray()
  res.json(rows)
}))

app.get("/admin/stats", verifyToken, verifyAdmin, asyncRoute(async (_req, res) => {
  const database = await connect()
  const [totalUsers, totalTutors, pendingTuitions, approvedTuitions, payments] = await Promise.all([
    database.collection("users").countDocuments({}),
    database.collection("users").countDocuments({ role: "tutor" }),
    database.collection("tuitions").countDocuments({ approvalStatus: "pending" }),
    database.collection("tuitions").countDocuments({ approvalStatus: "approved" }),
    database.collection("payments").find({ paymentStatus: "paid" }).toArray(),
  ])
  const revenue = payments.reduce((sum, payment) => sum + (typeof payment.amount === "number" ? payment.amount : 0), 0)
  res.json({ totalUsers, totalTutors, pendingTuitions, approvedTuitions, revenue })
}))

app.post("/payments/create-checkout-session", verifyToken, verifyRole("student", "tutor"), asyncRoute(async (req, res) => {
  if (!stripe) return res.status(503).json({ message: "Stripe is not configured." })
  const claims = auth(req)
  const planName = claims.role === "tutor" ? "Tutor Pro" : "Student Pro"
  const amount = claims.role === "tutor" ? 1500 : 1000
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").split(",")[0]?.trim() || "http://localhost:3000"
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: amount,
        product_data: { name: planName },
      },
    }],
    customer_email: claims.email,
    success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/payment/cancel`,
    metadata: { userEmail: claims.email, userName: claims.name, userRole: claims.role, planName },
  })
  if (!session.url) return res.status(500).json({ message: "Checkout URL could not be created." })
  res.json({ sessionId: session.id, url: session.url })
}))

app.post("/payments/verify-session", verifyToken, verifyRole("student", "tutor"), asyncRoute(async (req, res) => {
  if (!stripe) return res.status(503).json({ message: "Stripe is not configured." })
  const sessionId = String(req.body.sessionId ?? "")
  if (!sessionId) return res.status(400).json({ message: "Session ID is required." })
  const session = await stripe.checkout.sessions.retrieve(sessionId)
  if (session.payment_status !== "paid") return res.status(400).json({ message: "Payment is not complete." })
  if ((session.metadata?.userEmail ?? "") !== auth(req).email) return res.status(403).json({ message: "Payment belongs to another user." })
  res.json({ verified: true, plan: "pro" })
}))

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ message: "Internal server error." })
})

connect().then(() => {
  app.listen(port, () => console.log(`MentorLagbe server listening on port ${port}`))
}).catch((error) => {
  console.error("Failed to connect to MongoDB", error)
  process.exit(1)
})
