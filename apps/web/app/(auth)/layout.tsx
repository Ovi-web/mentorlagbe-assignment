import Image from "next/image"
import { SiteFooter } from "@/components/site-footer"
import authImage from "@/app/images/online-tutoring-session.jpg"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <main className="relative isolate min-h-[calc(100svh-76px)] overflow-hidden bg-background px-4 py-8 text-foreground sm:px-6 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/3 size-[34rem] rounded-full bg-brand/10 blur-3xl"
        />
        <div className="mx-auto grid min-h-[calc(100svh-156px)] w-full max-w-[1320px] grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_0.92fr] lg:gap-14">
          <aside className="relative hidden min-h-[580px] overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-2xl shadow-brand/10 lg:block">
            <Image
              alt="A tutor and learner working through a lesson together"
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              src={authImage}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-background/10 via-background/25 to-background/95" />
            <div className="absolute inset-x-0 bottom-0 p-8 xl:p-10">
              <span className="inline-flex items-center rounded-full border border-brand/25 bg-brand/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-brand backdrop-blur">
                LEARNING THAT FITS YOUR GOALS
              </span>
              <h2 className="mt-5 max-w-lg text-3xl leading-tight font-semibold tracking-tight text-foreground xl:text-4xl">
                The right guidance can change what feels possible.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
                Find personal learning support with tutors who understand your
                goals, subject, and schedule.
              </p>
            </div>
          </aside>
          <div className="relative flex justify-center">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
