# MentorLagbe

MentorLagbe is a full-stack tutoring marketplace for students and tutors. Students discover and apply to approved tuition posts, tutors manage listings and applicants, and administrators moderate users, posts, and transactions.

## Live deployment

Add the deployed Next.js and Express URLs here before submission.

## Demo account

Run the seed script to create the demo admin record and 12 approved tuition posts. BetterAuth account credentials must be created through `/sign-up` or configured separately; the seed intentionally does not store passwords.

- Demo admin email: `admin@mentorlagbe.test`
- Demo admin password: configured through the deployed authentication provider

## Key features

- Role-based student, tutor, and admin dashboards
- MongoDB-backed tuition, application, payment, bookmark, and review data
- BetterAuth email/password and optional Google sign-in
- JWT-protected Express API with student/tutor/admin ownership checks
- Stripe Checkout, signed webhooks, and idempotent payment records
- Server-side ImgBB image uploads
- Search, filters, pagination, dark/light theme, and responsive layouts

## Collection model

Application data uses exactly `users`, `tuitions`, `applications`, and `payments`. BetterAuth's own `session`, `account`, `verification`, and `jwks` collections are authentication infrastructure and are expected. Bookmarks are stored in `users.bookmarks`; reviews are stored in `tuitions.reviews`.

## Environment

Copy the example files:

- `apps/web/.env.example` to `apps/web/.env.local`
- `apps/server/.env.example` to `apps/server/.env`

Never commit real secrets. Set `MONGODB_URI`, `JWT_SECRET`/`BETTER_AUTH_SECRET`, `CLIENT_URL`, Stripe keys, and the ImgBB key in the deployment environment.

## Commands

```powershell
npm install
npm run dev
npm run dev:server
npm run typecheck
npm run lint
npm run build
```

Seed MongoDB safely with:

```powershell
npm run seed --workspace=server
```

The seed is idempotent and only updates/upserts its known demo records.

## Packages

Next.js 16, React 19, BetterAuth, MongoDB, Express 5, JSON Web Token, Stripe, Tailwind CSS, shadcn/ui workspace components, Lucide React, and Turborepo.
