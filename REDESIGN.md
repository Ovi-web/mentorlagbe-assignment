# MentorLagbe UI Redesign — Preservation Checklist & Plan

This document is the contract for the presentation-only redesign. It records every route, role, action, API call, and UI state found in the client before editing, the baseline check results, the design system plan, and observed bugs/mismatches that are **not** changed without approval.

Branch: `redesign` (created from `master` with all existing uncommitted work carried over; no data or backend files are edited or deleted).

## Hard preservation rules

Do not modify Express routes, controllers, middlewares, MongoDB schemas/indexes, BetterAuth/JWT config, Stripe logic, webhooks, environment variable names, URLs, request/response shapes, form field names, stored enum values (`student`, `tutor`, `admin`, `free`, `pro`, `pending`, `approved`, `rejected`, `accepted`, `Online`, `Offline`), validation rules, or role guards. Never print secrets. Never delete or reseed database content. Changes are presentation, copy, and reusable UI structure only.

## 1. Baseline checks (before any edits)

| Command | Result |
|---|---|
| `npm run lint --workspace=web` | pass |
| `npm run lint --workspace=server` | pass (`tsc --noEmit`) |
| `npm run lint --workspace=@workspace/ui` | pass |
| `npm run build --workspace=web` | pass (Next.js 16.4.6 Turbopack; 15 routes generated) |
| Root `npm run lint` / `npm run build` / `npx turbo build` | **blocked in this environment** — `npx turbo --version` exits `-1073741515` (DLL not found); turbo binary cannot start. Per-workspace commands are used instead. |

## 2. Routes, roles, and navigation inventory

Public routes (navbar/footer chrome; header rendered by `SiteChrome placement="header"` in root layout, footer manually rendered only on `/`, `/pricing`, `/about`, `/sign-in`, `/sign-up`):

| Route | Access | Purpose / actions |
|---|---|---|
| `/` | public | Hero search → `/tuitions`, 6 latest approved tuitions (`/api/tuitions/featured`), How It Works, subjects, community stats, testimonials, Free vs Pro pricing with Stripe CTA buttons, footer |
| `/tuitions` | public | Browse/filter approved tuitions, search bar (`q`/`search`, `subject`, `classLevel`, `mode`, `page`, `limit`), result count, clear filters, pagination, save/apply actions for signed-in students, sign-in prompt for guests |
| `/tuitions/[id]` | public | Tuition banner/details, key facts, description, tutor summary, reviews, student-only apply form (`tuitionId`, `studentPhone`, `preferredSchedule`, `studentNote`), duplicate-application state, save button, sticky desktop apply panel |
| `/pricing` | public | Tutor/Student audience tabs, Free vs Pro comparison, Stripe checkout buttons, links to `/sign-up?plan=free\|pro&role=tutor\|student`, current-plan state |
| `/about` | public | About hero, mission/statistics, principles, process, FAQ, CTA, footer |
| `/payment/success?session_id=...` | signed-in student/tutor | Calls `POST /payments/verify-session`, `GET /users/me`, `refresh()`; shows success/verification state and next step |
| `/payment/cancel` | public | Cancelled checkout message and return path |
| `/sign-in` | guest (or any) | Email/password login via `authClient.signIn.email({ callbackURL: "/dashboard" })`, optional Google via `authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })` gated on `GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET`, inline errors, password visibility toggle, loading |
| `/sign-up` | guest (or any) | Role radio Student (`student`) / Tutor (`mentor`), name/email/password, `authClient.signUp.email({ ..., accountType, callbackURL: "/dashboard" })`, `plan` is forced to `free` by sign-up hook, `?plan=&role=` used for pricing CTA context |
| `/not-found`, `/error` | public | Restyled message + Back to Home |

Dashboard routes (no public navbar/footer; `SiteChrome` returns `null` for `/dashboard*`):

| Route | Required role | Sections / actions |
|---|---|---|
| `/dashboard` | signed-in any | Redirects to `dashboardPath(user.role)` → `/dashboard/students`, `/dashboard/tutor`, `/dashboard/admin` |
| `/dashboard/students` and `/dashboard/students/[section]` | `student` | `overview` (profile summary, stat cards, quick links), `my-applications`, `saved-tuitions`, Pro upgrade button |
| `/dashboard/tutor` and `/dashboard/tutor/[section]` | `tutor` | `overview` (stats), `my-tuitions` (create/edit/delete/toggle active, banner image upload, Pro post limit), `applications` (accept/reject applicant status), Pro upgrade button, `/dashboard/tutor/tuitions/[id]` tuition detail view |
| `/dashboard/admin` and `/dashboard/admin/[section]` | `admin` | `overview` (stats from `/admin/stats`), `users` (role change), `tuitions` (approve/reject), `payments` (transactions) |
| `/dashboard/profile` | signed-in any | Name, phone number, bio, avatar upload; `PATCH /users/me` + `authClient.updateUser` / `refresh()` |

Role guards: `requireDashboardRole(role)` and `getDashboardUser()` in `apps/web/lib/dashboard-access.ts`; `resolveDashboardRole(role, accountType)` falls back `accountType === "mentor" ? "tutor" : "student"`; wrong role redirects to `${dashboardPath(user.role)}?notice=role-access-denied` which shows a dismissible toast.

## 3. API call preservation checklist

Client-to-Next-API calls (all preserved verbatim):

- `GET /api/tuitions/featured` → `getLatestApprovedTuitions()` (6 latest approved, active; `$project` omits `daysPerWeek` and `bannerImage`)
- `GET /api/tuitions?search=&q=&subject=&classLevel=&mode=&page=&limit=` → Express `GET /tuitions` → `{ items, page, limit, total, totalPages }`
- `GET /api/auth/token` → HS256 JWT for `backendRequest`
- `POST /api/images/upload` → ImgBB upload proxy
- `GET /api/student/applications` → Express `GET /applications/student/my`
- `GET /api/student/saved-tuitions` → Express `GET /saved-tuitions/student/my`
- `GET/POST/PATCH/DELETE /api/backend/[...path]` → `proxyBackendRequest` with JWT + role checks in `apps/web/lib/backend-proxy.ts`

Express API contract (`apps/server/src/server.ts`) consumed by client via `backendRequest` (path, method, role, key body fields):

| Endpoint | Method | Guard | Client action / body fields |
|---|---|---|---|
| `tuitions` | GET | public | Browse search/filter/pagination |
| `tuitions/:id` | GET | public | Tuition details server load |
| `users/me` | GET | authenticated | Profile, auth context, payment verification |
| `users/me` | PATCH | authenticated | Profile save (`name`, `phoneNumber`, `bio`, `image`) |
| `applications/student/my` | GET | student | Student applications list |
| `applications` | POST | student | Apply (`tuitionId`, `studentPhone`, `preferredSchedule`, `studentNote`; status `pending`; 409 duplicate) |
| `tuitions/:id/reviews` | POST | student | Review (`rating` 1–5, `comment`); accepted students only |
| `applications/:id` | DELETE | student | Cancel pending application (confirmation required) |
| `saved-tuitions/student/my` | GET | student | Saved tuitions list |
| `saved-tuitions` | POST | student | Save (`tuitionId`; free max 5; 409 duplicate) |
| `saved-tuitions/:id` | DELETE | student | Remove saved tuition (confirmation where destructive) |
| `tuitions/tutor/my` | GET | tutor | Tutor's tuitions |
| `tuitions` | POST | tutor | Create tuition (`title`, `subject`, `classLevel`, `mode` `Online`/`Offline`, `location`, `monthlyFee`, `daysPerWeek` number 1–7, `description`, `bannerImage`; free max 2) |
| `tuitions/:id` | PATCH | tutor | Edit tuition / `isActive` toggle |
| `tuitions/:id` | DELETE | tutor | Delete tuition (confirmation required) |
| `applications/tutor/my` | GET | tutor | Applicants list |
| `applications/:id/status` | PATCH | tutor | `status` `accepted` / `rejected` |
| `tuitions/admin/all` | GET | admin | All tuitions |
| `tuitions/:id/approval` | PATCH | admin | `approvalStatus` `approved` / `rejected` |
| `users` | GET | admin | All users |
| `users/:id/role` | PATCH | admin | `role` `student` / `tutor` / `admin` |
| `payments` | GET | admin | Transactions |
| `admin/stats` | GET | admin | `{ totalUsers, totalTutors, pendingTuitions, approvedTuitions, revenue }` |
| `payments/create-checkout-session` | POST | student, tutor | Stripe Checkout (Tutor Pro `$15`, Student Pro `$10`) |
| `payments/verify-session` | POST | student, tutor | `sessionId` verification; webhook upgrades plan |

Server-side direct DB reads: `getLatestApprovedTuitions()`, `getTuitionDetailsByIds()`, `getTutorOverview()`, `getTutorTuitions()`, `getTutorApplicants()`.

## 4. UI states preservation checklist

Every data view must provide: loading skeleton, empty state, error state with retry, and success/feedback state (inline message or toast). Specifically:

- Home featured tuitions: loading cards, empty, error + retry, 6 cards with signature `daysPerWeek` cell strip where data is available.
- Browse: loading skeleton, empty-search message `"No tuition matches these filters. Clear a filter to see more."`, error + retry, pagination (`totalPages`, Previous/Next/page numbers), clear-filters/reset, apply/save feedback, duplicate-application and free-bookmark-limit errors.
- Tuition details: not-found / unavailable, student-only apply panel, duplicate-application state, guest sign-in prompt, apply/save feedback, reviews list + review form for accepted students.
- Auth: role choice, inline validation/server errors, password visibility toggle, submitting state, Google button when enabled.
- Pricing/payment: current plan, pending checkout, success verification states, cancel state, clear next step.
- Student dashboard: profile summary, stat cards, applications and saved tuitions lists (skeleton/empty/error/retry), cancel confirmation.
- Tutor dashboard: stat cards, tuition form with image upload (skeleton/empty/error/retry), create/edit/delete/toggle-active confirmations, applicant accept/reject, free-post limit and Pro upgrade.
- Admin dashboard: stat cards from `/admin/stats`, users/tuitions/payments tables (skeleton/empty/error/retry), role and approval changes with confirmation for destructive actions.
- Profile: avatar upload validation (2 MB, JPEG/PNG/WebP), save feedback, inline errors.
- `DashboardToast` notice (`role-access-denied` and action notices) must remain; add consistent toast feedback for CRUD/auth flows.
- `prefers-reduced-motion` respected for all motion.

## 5. Design plan (presentation only)

1. **Tokens & shared components**: Replace `packages/ui/src/styles/globals.css` with a single token set (light `:root`, dark `.dark`), remove gradient washes and dark-mode override hacks. Tokens: `background` `#F7F9F8`/`#101C19`, `surface` `#FFFFFF`/`#172622`, `text` `#16231F`/`#EAF1EE`, `primary` `#0F5D4E`/`#5FC2A8`, `on-primary` `#FFFFFF`/`#0B1F1A`, `accent` `#F2B134`/`#F2B134` (text on accent always `#16231F`), `border` `#D5DEDA`/`#2E443D`, plus WCAG-AA accessible `success`, `warning`, `danger`. Map shadcn semantic variables to tokens so existing classes work. Fonts via `next/font/google`: `Bricolage Grotesque` headings (`--font-heading`), `Source Sans 3` body (`--font-sans`), one heading scale, body ≥16px, measure <75ch. One primary, one secondary, one danger button style; shared input/select/card/badge/skeleton components; same logo size/style everywhere. Signature tuition card: 7 small day cells with `daysPerWeek` filled plus text `"N days a week"` (count only, no weekday names); equal-height cards, fixed image ratio with fallback, clamped titles, bottom-aligned buttons.
2. **Navbar & footer**: Accessible mobile menu with visible active link, signed-in/out states, light/dark switch on public pages and dashboards, all existing footer links preserved, new X logo. Footer shown on all public pages (including `/tuitions`, `/tuitions/[id]`, `/payment/*`, `/error`, `/not-found`).
3. **Public pages**: Home (hero copy `"Find the right tutor for the way you learn"`, support `"Compare online and home tuition by subject, class level and monthly fee."`, button `"Find tuition"`, 6 latest approved tuitions, How It Works, subjects, **real** statistics/testimonials only, Free vs Pro pricing with Stripe buttons); browse (single search/filter bar, mobile drawer, result count, clear-filters, pagination); details (banner, key facts, description, tutor summary, sticky desktop apply panel, student-only and duplicate states); about; pricing; payment result; error/not-found with Back to Home. Replace invented statistics/testimonials with verified facts or remove, without editing stored DB content. Plain, friendly, sentence-case copy with action-specific buttons (`"Apply for tuition"`, `"Save changes"`), no lorem ipsum or placeholder text.
4. **Auth**: Role choice, inline errors, password visibility toggle, loading, existing BetterAuth calls and callback URLs untouched.
5. **Dashboards**: Collapsible sidebar, top bar, profile summary, reusable stat cards, tables → cards on mobile, confirmation before delete/cancel, consistent skeleton/empty/error/success states, theme switch.
6. **Final pass**: Verify checklist for student/tutor/admin, 360/768/1024/1440px without page-level horizontal scroll, focus visibility and labeled forms, route reload and signed-in persistence, lint/build, screenshots if a browser is available.

Avoid gradient washes, glass effects, identical boxes for every content kind, labels above every heading, and fade-in on every section. Motion is limited to interaction feedback and one restrained hero animation.

## 6. Observed bugs / mismatches — recorded, NOT changed

Questions for the owner before any backend, contract, or data change:

1. **Home 7-cell day strip**: `/api/tuitions/featured` (`getLatestApprovedTuitions()` in `apps/web/lib/tuition-data.ts`) omits `daysPerWeek` and `bannerImage` in its `$project`. The signature 7-cell strip cannot render on home cards unless the query includes `daysPerWeek`. May we add `daysPerWeek: 1` (and `bannerImage: 1`) to that projection, or should home cards omit the strip?
2. **`daysPerWeek` type mismatch**: `DAYS_PER_WEEK_OPTIONS` (`apps/web/lib/tuition-options.ts`) are strings `"1 day / week"` … `"7 days / week"`, while Express `POST /tuitions` stores `daysPerWeek: Number(...)` (1–7) and `getTuitionDetailsByIds` converts it to a string via `asText`. We will parse counts defensively from either form in the presentation layer without changing stored values; please confirm the stored format you want long term.
3. **Student applications hook mismatch**: `GET /api/student/applications` proxies Express `GET /applications/student/my`, which returns flat application rows (`tuitionId`, `tuitionTitle`, `subject`, `tutorEmail`, `studentName`, `studentEmail`, `studentPhone`, `preferredSchedule`, `studentNote`, `status`, `appliedAt`). `apps/web/hooks/use-student-applications.ts` requires nested `item.tuition.tutor.name` and throws `"The applications service returned an invalid record."` on real rows. Should the client parser accept the flat rows (recommended, presentation-only), or should the API response shape change?
4. **Saved tuitions hook mismatch**: `GET /api/student/saved-tuitions` proxies Express `GET /saved-tuitions/student/my`, which returns raw tuition documents (`_id`, `title`, `subject`, `tutorEmail`, etc.). `apps/web/hooks/use-student-saved-tuitions.ts` requires `{ id, savedAt, tuition: { id, title, subject, tutorName, monthlyFee } }` and throws `"The saved tuitions service returned an invalid record."` Should the client parser accept raw tuition documents (recommended, presentation-only), or should the API response shape change?
5. **Missing footer on several public routes**: `SiteFooter` is rendered manually on `/`, `/pricing`, `/about`, `(auth)/layout`; `SiteChrome placement="footer"` is never used, so `/tuitions`, `/tuitions/[id]`, `/payment/*`, `/error`, `/not-found` have no footer. We plan to include the footer consistently via `SiteChrome` without changing any links.
6. **Invented statistics and testimonials**: Home hero, subjects, community stats, testimonials, and about mission contain invented figures (e.g. "2,500+ Verified tutors", "15,000+ Active students", "98% Student satisfaction", "500+ Active tutors", anonymous learner stories). These are not backed by the database. We will remove them or replace with real counts from existing endpoints only; please confirm whether any specific copy should be kept.
7. **Pricing copy vs backend features**: Some pricing claims (e.g. "Verified PRO badge", "Featured search and homepage listings", "24/7 priority tutor support", "High priority", "Instant alerts") are not implemented in Express. We will keep plan names/prices/CTAs and only present accurate, verifiable plan differences (post limit 2 vs unlimited, bookmark limit 5 vs unlimited, Pro plan status); please confirm.
8. **Duplicate button files**: `packages/ui/src/components/button.tsx` and `apps/web/components/ui/button.tsx` are near-identical shadcn implementations; both are imported. We will unify their presentation behind the three required button styles without changing call sites' props.
9. **Footer contact details**: `hello@mentorlagbe.com` and "Learn from wherever you are" are static footer copy; will be preserved as-is unless you want them changed.

## 7. Verification log (updated after each step)

| Step | Lint | Build | Commit |
|---|---|---|---|
| Baseline | pass (web, server, ui) | pass (web) | — |
| 1. Tokens & shared components | pending | pending | pending |
| 2. Navbar & footer | pending | pending | pending |
| 3. Public pages | pending | pending | pending |
| 4. Auth | pending | pending | pending |
| 5. Dashboards | pending | pending | pending |
| 6. Final pass | pending | pending | pending |
