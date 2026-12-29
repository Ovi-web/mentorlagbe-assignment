const impactStats = [
  { value: "2,500+", label: "Tutor profiles" },
  { value: "15,000+", label: "Learners reached" },
  { value: "6+", label: "Learning categories" },
  { value: "98%", label: "Positive feedback" },
]

export function MissionSection() {
  return (
    <section
      aria-labelledby="mission-title"
      className="px-5 py-16 sm:px-7 sm:py-24 lg:px-10"
      id="our-mission"
    >
      <div className="mx-auto grid max-w-[1360px] gap-8 rounded-[2rem] border border-border/80 bg-card/85 p-6 shadow-[0_32px_90px_-64px_color-mix(in_srgb,var(--brand)_48%,transparent)] backdrop-blur-sm sm:p-9 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14 lg:p-12">
        <div className="text-center">
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-brand">
            OUR MISSION
          </p>
          <h2
            className="mx-auto max-w-xl text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl"
            id="mission-title"
          >
            Make trusted guidance easier to find.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Learning is personal, but finding the right support can be
            difficult. MentorLagbe gives learners a clearer way to discover
            tutors and mentors who match their goals.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            We want educators to share their expertise with confidence and
            learners to feel supported as they take the next step.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {impactStats.map((stat, index) => (
            <div
              className="rounded-2xl border border-border/80 bg-background/70 p-4 shadow-sm sm:p-5"
              key={stat.label}
            >
              <p
                className={
                  index % 2 === 0
                    ? "font-mono text-2xl font-semibold text-brand sm:text-3xl"
                    : "font-mono text-2xl font-semibold text-foreground sm:text-3xl"
                }
              >
                {stat.value}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
