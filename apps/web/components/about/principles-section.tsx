import { Heart, ShieldCheck, Sparkles } from "lucide-react"

const principles = [
  {
    title: "Trust through transparency",
    description:
      "Clear profiles and honest expectations help learners choose with confidence.",
    icon: ShieldCheck,
  },
  {
    title: "Learning for every goal",
    description:
      "Different backgrounds and ambitions deserve flexible, welcoming support.",
    icon: Heart,
  },
  {
    title: "Mentors who make a difference",
    description:
      "We help skilled educators share what they know and grow their impact.",
    icon: Sparkles,
  },
]

export function PrinciplesSection() {
  return (
    <section
      aria-labelledby="principles-title"
      className="border-y border-border/80 bg-gradient-to-br from-muted via-muted/65 to-brand/[0.07] px-5 py-20 sm:px-7 sm:py-24 lg:px-10"
      id="principles"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand">
            WHAT GUIDES US
          </p>
          <h2
            className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            id="principles-title"
          >
            Designed for better learning
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Our choices start with the people who teach and learn.
          </p>
        </div>

        <div className="mt-11 grid gap-5 md:grid-cols-3">
          {principles.map((principle) => {
            const Icon = principle.icon

            return (
              <article
                className="rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl hover:shadow-brand/5"
                key={principle.title}
              >
                <span className="flex size-12 items-center justify-center rounded-2xl border border-brand/15 bg-background text-brand">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {principle.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
