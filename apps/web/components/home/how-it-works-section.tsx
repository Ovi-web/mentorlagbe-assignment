import { GraduationCap, Search, Users, Zap } from "lucide-react"

const steps = [
  {
    number: "01",
    phase: "DISCOVER",
    title: "Create your profile",
    description:
      "Share your goals, subjects, and schedule so we can tailor your search.",
    icon: Users,
  },
  {
    number: "02",
    phase: "CONSULT",
    title: "Explore your options",
    description:
      "Compare experienced tutors and mentor-led batches that fit your needs.",
    icon: Search,
  },
  {
    number: "03",
    phase: "STRATEGIZE",
    title: "Connect and plan",
    description:
      "Talk through expectations, availability, and a learning plan together.",
    icon: Zap,
  },
  {
    number: "04",
    phase: "EXCEL",
    title: "Start learning",
    description:
      "Meet regularly, build momentum, and keep moving toward your goals.",
    icon: GraduationCap,
  },
]

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="steps-title"
      className="scroll-mt-24 px-5 py-12 sm:px-7 sm:py-14 lg:px-8"
      id="how-it-works"
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
            THE MENTORLAGBE PATH
          </p>
          <h2
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            id="steps-title"
          >
            Your structured path to academic success
          </h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
            A clear, guided journey designed to help you reach your goals.
          </p>
        </div>

        <div className="relative mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div
            aria-hidden="true"
            className="absolute top-8 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-transparent via-brand/65 to-transparent xl:block"
          />
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <article
                className="relative rounded-xl border border-border/80 bg-card/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl hover:shadow-brand/5 sm:p-4"
                key={step.number}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-brand/20 bg-brand/10 px-2 py-1 text-[9px] font-semibold tracking-wide text-brand">
                    {step.number} / {step.phase}
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-lg border border-brand/15 bg-background text-brand shadow-sm">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  {step.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
