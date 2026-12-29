import Link from "next/link"

import { BrandLogo } from "@/components/brand-logo"

export function AuthBrand() {
  return (
    <Link
      aria-label="MentorLagbe home"
      className="mx-auto flex w-fit items-center justify-center rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      href="/"
    >
      <BrandLogo
        className="h-12 w-auto object-contain sm:h-14"
        loading="eager"
      />
    </Link>
  )
}
