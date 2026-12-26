# EcoWeave Technologies — Production Deployment Guide

This guide covers deploying the existing **Next.js 16 + Prisma 6 + PostgreSQL + Auth.js v5** platform safely. Do **not** run destructive commands (`prisma migrate reset`, `db push --force-reset`) against production databases.

## 1. Required Services & Accounts

| Service | Purpose | Recommended Providers |
| --- | --- | --- |
| **Hosting** | Next.js App Router runtime | Vercel, Railway, Render, Fly.io, or Docker VPS |
| **Database** | PostgreSQL 15+ | Neon, Supabase Postgres, Railway Postgres, AWS RDS |
| **Email** | Transactional emails (verification, reset, notifications) | Resend (verified domain required) |
| **Object Storage** | Private persistent file uploads | Cloudflare R2, AWS S3, Backblaze B2, or MinIO |
| **Payments** *(optional)* | Paid course checkouts & refunds | Razorpay (India) |
| **Monitoring** *(recommended)* | Runtime error tracking & uptime | Sentry / Logtail / Vercel Observability |
| **Redis** *(multi-instance)* | Distributed rate limiting | Upstash Redis (replaces single-instance in-memory limiter in `src/lib/security.ts`) |

## 2. Environment Variables

Copy `.env.example` to `.env` for local runs, or configure them inside your hosting provider's encrypted Environment Variables UI. **Never commit `.env` or real secrets.**

- `DATABASE_URL` — PostgreSQL connection string (`?sslmode=require` in production)
- `AUTH_SECRET` — Generate with `npx auth secret` or `openssl rand -base64 32`
- `AUTH_URL` — Canonical HTTPS origin (e.g. `https://ecoweave.example.org`)
- `AUTH_TRUST_HOST` — `true` behind reverse proxies / Vercel
- `RESEND_API_KEY` & `EMAIL_FROM` — Verified Resend API key & sender address
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` — Private S3-compatible bucket (keep bucket **private**; never enable public read!)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` — Optional until paid courses go live

## 3. Database Setup & Migrations

1. Provision a managed PostgreSQL database with automated daily backups and point-in-time recovery (PITR) enabled.
2. Locally against a staging/production-ready database, create and review migrations:
   ```powershell
   npx prisma migrate dev --name initial_platform
   ```
3. In CI / production deployments, apply committed migrations non-destructively:
   ```powershell
   npx prisma generate
   npx prisma migrate deploy
   ```
4. Seed required role definitions (safe/idempotent):
   ```powershell
   npx tsx prisma/seed-roles.ts
   ```
5. Provision the initial Administrator account securely via CLI (public admin signup is disabled):
   ```powershell
   $env:ADMIN_NAME="Primary Administrator"
   $env:ADMIN_EMAIL="admin@yourdomain.org"
   $env:ADMIN_PASSWORD="Strong!UniquePassword123"
   npx tsx scripts/provision-admin.ts
   ```

## 4. Build & Start Commands

- **Build command:** `npx prisma generate && npm run build`
- **Start command:** `npm run start`
- **Node version:** Node 20+ (LTS recommended for production hosting; repo currently built on Node 26)

## 5. Deploying to Vercel (Recommended)

1. Push the repository to GitHub/GitLab/Bitbucket (confirm `.env*` and `/uploads/` are ignored by `.gitignore`).
2. Import the repository into Vercel and select **Next.js** framework preset.
3. Add all environment variables under **Project Settings → Environment Variables** (`Production` + `Preview`).
4. Set Build Command to `npx prisma generate && npm run build`.
5. Trigger the first deployment and verify build logs succeed.
6. Run `npx prisma migrate deploy`, `npx tsx prisma/seed-roles.ts`, and `scripts/provision-admin.ts` against the production `DATABASE_URL` once before opening sign-ups.

## 6. Domain & HTTPS Configuration

1. Attach your custom domain in your host's Domains panel and configure the DNS `A` / `CNAME` records.
2. Wait for automatic TLS/SSL certificate issuance (HTTPS is mandatory for `Secure` Auth.js cookies and HSTS headers configured in `next.config.ts`).
3. Update `AUTH_URL` to match the exact production `https://` origin and redeploy so email verification links, password resets, `robots.txt`, and `sitemap.xml` emit the right canonical domain.

## 7. Backup & Recovery Strategy

- Enable automated daily PostgreSQL snapshots (minimum 7–30 day retention) and verify restore drills quarterly.
- Enable versioning on your private S3/R2 bucket for uploaded documents and official certificates.
- Store secrets in your hosting provider + a team password manager (never in source control).

## 8. Post-Deployment Verification Checklist

- [ ] Visit `/`, `/about`, `/internships`, `/courses`, `/research`, `/research/publications`, `/ambassador`, `/contact` over HTTPS.
- [ ] Confirm `/robots.txt` blocks `/admin/`, `/student/`, `/mentor/`, `/api/` and `/sitemap.xml` lists public pages with the production domain.
- [ ] Register a test Student account; confirm verification email arrives (check `/admin/email-logs` shows `SENT`).
- [ ] Confirm wrong password fails login, correct login redirects to `/student/dashboard`, and cross-role routes redirect to `/unauthorized`.
- [ ] Test duplicate internship application rejection (`409`) and mentor assignment scoping.
- [ ] Upload a test PDF on `/documents`, verify storage provider shows `S3`, download succeeds for owner/admin and returns `403` for unrelated users.
- [ ] Verify `/admin/dashboard` loads real DB counts, `/admin/support` and `/notifications` work, and check security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`).
- [ ] If Razorpay is enabled, run a live/test transaction verifying HMAC-SHA256 verification before enabling paid courses.
