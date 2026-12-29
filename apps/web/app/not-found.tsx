import Link from "next/link"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-5 text-center">
      <div>
        <p className="text-sm font-semibold text-brand">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-muted-foreground">This page does not exist or is no longer available.</p>
        <Link className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-primary-foreground" href="/">
          Back to Home
        </Link>
      </div>
    </main>
  )
}
