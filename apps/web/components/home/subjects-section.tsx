import Link from "next/link"
import {
  Atom,
  BookOpen,
  Calculator,
  Code2,
  FlaskConical,
  GraduationCap,
  Languages,
} from "lucide-react"

const subjects = [
  {
    title: "STEM & Mathematics",
    description: "Mathematics, algebra, and problem-solving.",
    icon: Calculator,
  },
  {
    title: "Natural Sciences",
    description: "Physics, chemistry, and biology.",
    icon: Atom,
  },
  {
    title: "Computer Science & Tech",
    description: "Programming, coding, and digital skills.",
    icon: Code2,
  },
  {
    title: "Languages & IELTS Prep",
    description: "English, language skills, and exam preparation.",
    icon: Languages,
  },
  {
    title: "Commerce & Finance",
    description: "Accounting and practical business foundations.",
    icon: BookOpen,
  },
  {
    title: "Admission & Test Prep",
    description: "Structured practice for your next milestone.",
    icon: GraduationCap,
  },
]

export function SubjectsSection() {
  return (
    <section
      aria-labelledby="subjects-title"
      className="scroll-mt-24 border-y border-border/80 bg-gradient-to-br from-muted/60 via-background to-brand/[0.06] px-5 py-12 sm:px-7 sm:py-14 lg:px-8"
      id="subjects"
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
            EXPLORE YOUR INTERESTS
          </p>
          <h2
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            id="subjects-title"
          >
            Learn what moves you forward
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-muted-foreground sm:text-sm">
            Explore focused support across academics, technology, languages,
            and more.
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const Icon = subject.icon

            return (
              <Link
                className="group flex min-h-[76px] items-center gap-3 rounded-xl border border-border/80 bg-card/80 p-3.5 transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-brand/[0.06]"
                href="#featured-tuitions"
                key={subject.title}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-foreground group-hover:text-brand sm:text-sm">
                    {subject.title}
                  </span>
                  <span className="mt-1 block truncate text-[10px] text-muted-foreground sm:text-xs">
                    {subject.description}
                  </span>
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
