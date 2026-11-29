# Supabase + Vercel deployment

## Supabase connection strings
In Supabase, open **Project Settings → Database → Connection string**.

- `DATABASE_URL`: use the Supavisor transaction pooler for Vercel runtime connections (normally port `6543`). Include the pooler parameters Supabase currently displays; Prisma commonly uses `?pgbouncer=true`.
- `DIRECT_URL`: use the direct database connection (normally port `5432`) for Prisma migrations. If your network cannot reach the direct endpoint, use Supabase's session pooler for migrations.
- Replace password placeholders and URL-encode special characters in the password.

Never commit credentials or use a `NEXT_PUBLIC_` prefix for database secrets.

## Local setup
1. Install Node.js 20.9+.
2. Clone the repository and run `npm install`.
3. Copy `.env.example` to `.env` and fill in the database URLs and a strong `AUTH_SECRET`.
4. Generate a secret using `openssl rand -base64 32`.
5. Run `npx prisma generate`.
6. Apply the schema using `npx prisma migrate deploy`.
7. Start with `npm run dev`.

## Vercel
1. Import `nandinibm12/410_Nandinib` into Vercel and select `main`.
2. Keep the Next.js framework preset and default build command `npm run build`.
3. Add `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET` under Project Settings → Environment Variables. Add them to the environments you intend to use.
4. Deploy the project.

## Apply database migrations
The migration files are committed in `prisma/migrations`. Before the first production use, run `npx prisma migrate deploy` from a trusted terminal configured with the production environment variables, or use a controlled CI migration job. Do not run migrations from every serverless invocation.

## First admin account
1. Register through the application.
2. In Supabase SQL Editor, run this query with the account email:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

3. Sign out and sign back in. The app reads the current role from the database for each authenticated request.

## Smoke tests
- Register and sign in.
- Confirm a normal user cannot create, edit, or delete events (403 response).
- Promote an account to ADMIN and test event creation, editing, and deletion.
- Register for an event and confirm duplicate registrations are rejected.
- Set an event capacity and confirm full events reject further registrations.
- Delete an event and confirm its registrations are deleted too.

The application uses a seven-day signed HTTP-only session cookie and bcrypt password hashes. Use a unique, strong secret per deployment environment.
