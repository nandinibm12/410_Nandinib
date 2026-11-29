# Event Management Portal

A full-stack event management application built with Next.js, PostgreSQL (Supabase), Prisma, and deployed on Vercel.

## Features
- Browse upcoming events and view event details
- Register and sign in with email/password
- Register for events; duplicate registrations are prevented
- Admin dashboard to create, edit, and delete events
- Server-side validation and role-based authorization
- Responsive event calendar/list experience

## Stack
- Next.js App Router, React, TypeScript
- Supabase PostgreSQL
- Prisma ORM
- Signed, HTTP-only JWT session cookies (jose)
- bcryptjs password hashing
- Vercel deployment

## Local setup
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env` and fill in the Supabase connection strings and a long random `AUTH_SECRET`.
3. Install dependencies: `npm install`.
4. Generate Prisma Client: `npx prisma generate`.
5. Apply migrations: `npx prisma migrate deploy` (for a fresh local/dev database use `npx prisma migrate dev --name init`).
6. Start the app: `npm run dev`.

## Create the first admin
Register a normal account in the app, then run this SQL in Supabase SQL Editor, replacing the email:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Do not expose database credentials or `AUTH_SECRET` in client-side variables.

## Vercel deployment
- Import this GitHub repository into Vercel.
- Add `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET` in Project → Settings → Environment Variables (Production, Preview, Development as needed).
- `DATABASE_URL` should be the Supabase pooled connection string (port 6543, with `pgbouncer=true`).
- `DIRECT_URL` should be the Supabase direct connection string (port 5432), used for Prisma migrations.
- Build command: `npm run build` (the build script generates Prisma Client).
- Deploy. Then run `npx prisma migrate deploy` from a trusted local terminal using the same production environment values, or use a controlled migration workflow before promoting a deployment.
- After deployment, register an account and promote it to ADMIN using the SQL above.

See `DEPLOYMENT.md` for detailed Supabase and Vercel instructions.
