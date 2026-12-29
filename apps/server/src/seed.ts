import "dotenv/config"
import { MongoClient } from "mongodb"

const mongoUri = process.env.MONGODB_URI
if (!mongoUri) throw new Error("MONGODB_URI is required")

const client = new MongoClient(mongoUri)
const database = client.db(process.env.MONGODB_DB ?? "mentorlagbe")

const tutors: [string, string, string, string][] = [
  ["Ayesha Rahman", "ayesha@mentorlagbe.test", "student", "Math"],
  ["Rafiul Islam", "rafiul@mentorlagbe.test", "student", "Physics"],
  ["Nusrat Jahan", "nusrat@mentorlagbe.test", "student", "Programming"],
]

async function main() {
  await client.connect()
  await database.collection("users").updateOne(
    { email: "admin@mentorlagbe.test" },
    { $set: {
      name: "MentorLagbe Admin",
      email: "admin@mentorlagbe.test",
      role: "admin",
      plan: "free",
      phone: "",
      bio: "Demo administrator",
      createdAt: new Date(),
    } },
    { upsert: true },
  )

  for (const [name, email, role, subject] of tutors) {
    await database.collection("users").updateOne(
      { email },
      { $set: { name, email, role: "tutor", plan: "free", phone: "", bio: `Tutor for ${subject}`, createdAt: new Date() } },
      { upsert: true },
    )
  }

  const subjects: [string, string, string, "Online" | "Offline", string, number][] = [
    ["Mathematics Foundation", "Math", "Class 8", "Online", "Dhaka", 3500],
    ["O-Level Physics", "Physics", "O-Level", "Offline", "Dhaka", 5000],
    ["Programming with JavaScript", "Programming", "College", "Online", "Remote", 4500],
    ["IELTS Writing Sprint", "IELTS", "University", "Online", "Remote", 6000],
    ["Higher Math Mastery", "Math", "Class 10", "Offline", "Chattogram", 4200],
    ["Physics for Admission", "Physics", "Admission", "Online", "Remote", 5500],
    ["Python for Beginners", "Programming", "Class 9", "Online", "Dhaka", 3800],
    ["IELTS Speaking Practice", "IELTS", "University", "Offline", "Dhaka", 3200],
    ["Class 7 Science", "Science", "Class 7", "Online", "Remote", 3000],
    ["Chemistry Problem Solving", "Chemistry", "HSC", "Offline", "Sylhet", 4800],
    ["Biology Revision", "Biology", "HSC", "Online", "Remote", 4100],
    ["English Grammar", "English", "Class 6", "Offline", "Rajshahi", 2800],
  ]

  for (let index = 0; index < subjects.length; index += 1) {
    const [title, subject, classLevel, mode, location, monthlyFee] = subjects[index]!
    const tutor = tutors[index % tutors.length]!
    await database.collection("tuitions").updateOne(
      { title, tutorEmail: tutor[1] },
      { $set: {
        title, subject, classLevel, mode, location, monthlyFee,
        daysPerWeek: 3,
        bannerImage: "",
        description: `${title} with a structured weekly learning plan.`,
        tutorName: tutor[0],
        tutorEmail: tutor[1],
        approvalStatus: "approved",
        isActive: true,
        createdAt: new Date(Date.now() - index * 86_400_000),
      } },
      { upsert: true },
    )
  }

  await database.collection("applications").createIndex(
    { tuitionId: 1, studentEmail: 1 },
    { unique: true, name: "unique_tuition_student_application" },
  )
  await database.collection("payments").createIndex(
    { stripeSessionId: 1 },
    { unique: true, sparse: true, name: "unique_stripe_session" },
  )
  console.log("Seed completed: 1 demo admin, 3 tutors, 12 approved tuitions.")
  await client.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
