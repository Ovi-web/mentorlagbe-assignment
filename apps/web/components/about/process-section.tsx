import { GraduationCap, Target, Users, Zap } from "lucide-react"

const steps = [
  {
    number: "01",
    title: "Share your goals",
    description:
      "Tell us what you want to learn, your preferred pace, and when you are available.",
    icon: Users,
  },
  {
    number: "02",
    title: "Discover a good fit",
    description:
      "Compare mentor profiles, subjects, schedules, and learning styles.",
    icon: Target,
  },
  {
    number: "03",
    title: "Plan your sessions",
    description:
      "Connect with a mentor and agree on a clear path for your first lessons.",
    icon: Zap,
  },
  {
    number: "04",
    title: "Keep making progress",
    description:
      "Build a steady routine, ask questions, and celebrate each new skill.",
    icon: GraduationCap,
  },
]

export function AboutProcessSection() {
  return (
    <section
      aria-labelledby="process-title"
      className="px-5 py-20 sm:px-7 sm:py-24 lg:px-10"
      id="our-process"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand">
            A CLEAR WORKFLOW
          </p>
          <h2
            className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            id="process-title"
          >
            From your first search to your first session
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            A few clear steps help turn a learning goal into a routine.
          </p>
        </div>

        <div className="mt-11 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <article
                className="rounded-3xl border border-border/80 bg-card/80 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/5"
                key={step.number}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                    {step.number}
                  </span>
                  <Icon aria-hidden="true" className="size-5 text-brand" />
                </div>
                <h3 className="mt-5 font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
