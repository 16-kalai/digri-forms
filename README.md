# Recruiter Profile & Resume Study

A short user-research form that asks recruiters/HR which candidate profile and which resume layout they prefer. Includes a password-protected admin dashboard with charts, side-bias diagnostics, searchable response list, and CSV export.

## Features

- Multi-step form (name/email → segmentation → optional demographics → 2 side-by-side PDF comparisons)
- Side-by-side PDF viewer with zoom, scroll, and "open in new tab"
- A/B order is randomized per respondent to control for left-side bias (and the actual order shown is recorded)
- SQLite for local dev, Postgres-ready for production (single `DATABASE_URL` switch)
- Admin dashboard at `/admin` with KPI cards, role/hiring breakdown, choice-by-role cross-tabs, side-bias check, response table, and CSV export

## Local development

```bash
npm install
npx prisma generate
npx prisma migrate dev   # creates dev.db
npm run dev
```

Open <http://localhost:3000> for the form, <http://localhost:3000/admin> for the dashboard.

The admin password is in `.env` as `ADMIN_PASSWORD` (default: `Kalai@2816`). Change `ADMIN_SESSION_SECRET` to any random string before deploying.

## Deploying to Vercel

Vercel's filesystem is read-only at runtime, so you must use Postgres in production (not SQLite).

### 1. Provision a Postgres database

Easiest option: [Neon](https://neon.tech) free tier (or Vercel Postgres / Supabase). Copy the connection string — it looks like `postgresql://user:pass@host/db?sslmode=require`.

### 2. Switch the Prisma provider

Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"   // was "sqlite"
}
```

Delete the `prisma/migrations/` folder (the SQLite migration won't apply to Postgres) and instead push the schema directly:

```bash
DATABASE_URL="postgresql://…" npx prisma db push
```

### 3. Push to Vercel

```bash
vercel
```

Set these environment variables in the Vercel project settings:

| Var | Value |
| --- | --- |
| `DATABASE_URL` | Your Postgres connection string |
| `ADMIN_PASSWORD` | `Kalai@2816` (or whatever you want) |
| `ADMIN_SESSION_SECRET` | Any random 32+ char string |

### 4. Re-deploy

`vercel --prod`. The `build` script runs `prisma generate` first so the client targets the right provider.

## Tech

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4
- Prisma 7 (with `@prisma/adapter-better-sqlite3` locally and `@prisma/adapter-pg` in production — auto-selected from the DATABASE_URL prefix in `src/lib/prisma.ts`)
- react-pdf (pdfjs v5)
- Recharts for dashboard charts
- Zod for request validation

## Where things live

- Form: `src/components/FormFlow.tsx`
- PDF viewer: `src/components/PdfPane.tsx`
- Submission API: `src/app/api/responses/route.ts`
- Dashboard (server): `src/app/admin/page.tsx`
- Dashboard (client/charts): `src/app/admin/DashboardView.tsx`
- Prisma schema: `prisma/schema.prisma`
- PDFs: `public/pdfs/{profile-a,profile-b,resume-a,resume-b}.pdf`
