import { ChevronDown } from "lucide-react"

const questions = [
  {
    question: "Who can use MentorLagbe?",
    answer:
      "Learners looking for one-to-one tutoring or a focused mentorship group can explore the platform. Educators can create a profile to share their experience and subjects.",
  },
  {
    question: "How do I choose a mentor?",
    answer:
      "Start with your subject and goals, then compare each mentor's background, teaching approach, availability, and listed session details.",
  },
  {
    question: "Can I learn online or in person?",
    answer:
      "Available formats depend on each mentor. Check the profile and confirm the preferred session format before making a plan.",
  },
  {
    question: "How are mentor profiles reviewed?",
    answer:
      "Profiles are reviewed for completeness and the information provided. Always discuss your goals and expectations directly before starting sessions.",
  },
  {
    question: "What currency are membership prices shown in?",
    answer:
      "Any membership prices shown on MentorLagbe are listed in U.S. dollars. Check the plan details before signing up.",
  },
]

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-title"
      className="border-y border-border/80 bg-gradient-to-br from-muted via-muted/75 to-background px-5 py-20 sm:px-7 sm:py-24 lg:px-10"
      id="faq"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="mb-3 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand">
            GOOD TO KNOW
          </p>
          <h2
            className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            id="faq-title"
          >
            Questions you may have
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Helpful details about finding a mentor and getting started.
          </p>
        </div>

        <div className="space-y-3">
          {questions.map((item, index) => (
            <details
              className="group rounded-2xl border border-border/80 bg-card/85 px-5 shadow-sm transition-colors open:border-brand/25"
              key={item.question}
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-4 text-sm font-medium text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-brand transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="border-t border-border pt-3 pb-4 text-sm leading-6 text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
