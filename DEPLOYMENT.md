# SLRJ Digital – New Year 2027 Lucky Draw Platform (Supabase + Vercel)

## 1. Supabase PostgreSQL Setup

1. Create a new project on **Supabase** (https://supabase.com).
2. Go to **Project Settings → Database → Connection string**.
3. Copy both connection strings into `.env` (see `.env.example`):
   - `DATABASE_URL`: Transaction Pooler URI (`port 6543` with `?pgbouncer=true`)
   - `DIRECT_URL`: Session / Direct URI (`port 5432`)
4. Push the Prisma schema to Supabase:
   ```bash
   npx prisma db push
   ```
   *(Alternatively, paste [supabase/schema.sql](supabase/schema.sql) into the Supabase SQL Editor.)*

## 2. Local Development

```bash
npm install
npx prisma generate
npm run dev
```

## 3. Deploy to Vercel

1. Push the repository to GitHub and import into **Vercel**.
2. Add environment variables in Vercel Project Settings:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `AUTH_SECRET`
   - `ADMIN_DEFAULT_EMAIL`
   - `ADMIN_DEFAULT_PASSWORD`
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL`
3. Deploy — Vercel will build and serve all pages and API routes.
