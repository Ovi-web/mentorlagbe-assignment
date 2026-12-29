import { Star } from "lucide-react"

const testimonials = [
  {
    quote:
      "I found a patient math tutor who made difficult topics feel manageable.",
    name: "Mathematics learner",
  },
  {
    quote:
      "The flexible schedule helped me stay consistent with my IELTS practice.",
    name: "IELTS learner",
  },
  {
    quote:
      "My mentor helped me build confidence and a clear path into programming.",
    name: "Computer science learner",
  },
]

export function TestimonialsSection() {
  return (
    <section
      aria-labelledby="stories-title"
      className="scroll-mt-24 px-5 py-12 sm:px-7 sm:py-14 lg:px-8"
      id="about"
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-2 inline-flex rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-brand">
            LEARNER STORIES
          </p>
          <h2
            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            id="stories-title"
          >
            What our learning community says
          </h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
            Encouragement and guidance can make every next step feel possible.
          </p>
        </div>

        <div className="mt-7 grid gap-3 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              className="rounded-xl border border-border/80 bg-card/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-xl hover:shadow-brand/5 sm:p-5"
              key={testimonial.name}
            >
              <div
                aria-label="Rated 5 out of 5"
                className="flex items-center gap-1"
                role="img"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    aria-hidden="true"
                    className="size-4 fill-brand text-brand"
                    key={index}
                  />
                ))}
              </div>
              <blockquote className="mt-3 min-h-12 text-xs leading-5 text-foreground/90 sm:text-sm">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 border-t border-border/80 pt-3 text-[11px] font-medium text-brand">
                {testimonial.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
