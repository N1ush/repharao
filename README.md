# statroom MVP

Role-based onboarding MVP for **Creators** and **Brands** built with Next.js, TypeScript, Tailwind, Prisma, PostgreSQL, and Auth.js (NextAuth).

## Features

- Landing page with role-specific onboarding CTAs
- Signup/login using credentials (email + password)
- Google OAuth for creator login/connect flow
- Role-based route protection and redirects (`/creator` vs `/brand`)
- Creator dashboard with connected social account status
- Brand waitlist dashboard (auto-enrolled after brand signup)
- Waitlist API and health API
- Prisma schema + seed script + migration-ready setup

## Tech stack

- Next.js App Router + TypeScript
- Tailwind CSS
- PostgreSQL + Prisma ORM
- Auth.js (NextAuth) with Credentials + Google OAuth

## Environment variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Required minimum:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

## Setup

```bash
npm install
npm run prisma:generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Open: `http://localhost:3000`

## Demo users from seed

- Creator: `creator@statroom.dev` / `CreatorPass123!`
- Brand: `brand@statroom.dev` / `BrandPass123!`

## Routes

- `/` landing
- `/auth/signup`
- `/auth/login`
- `/creator`
- `/creator/connect`
- `/brand`
- `/api/waitlist`
- `/api/health`

## Notes

- Social OAuth placeholders for Instagram, TikTok, YouTube, and LinkedIn are scaffolded under `/api/social/connect/[provider]`.
- OAuth tokens are stored in DB for MVP compatibility; encrypt tokens at rest before production.
