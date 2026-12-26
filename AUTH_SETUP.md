# EcoWeave Technologies — Authentication & RBAC Setup Guide

This application implements **Auth.js v5 (`next-auth@5.0.0-beta.32`)**, **Prisma 6 (`@prisma/client` + `@auth/prisma-adapter`)**, **PostgreSQL**, **Zod v4**, and **bcryptjs (cost 12)** with server-side session verification and role-based access control.

## 1. Environment Variables

Copy `.env.example` to `.env` (never commit `.env`):

```powershell
Copy-Item .env.example .env
```

Set the required variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string used by Prisma |
| `AUTH_SECRET` | **Yes** | Cryptographic secret for signing/encrypting Auth.js cookies (`npx auth secret`) |
| `AUTH_URL` | **Yes** | Canonical origin (e.g. `http://localhost:3000` locally, `https://yourdomain.org` in production) |
| `AUTH_TRUST_HOST` | Optional | Set `true` behind reverse proxies/cloud hosts |
| `RESEND_API_KEY` | Optional (dev) / **Yes** (live email) | Resend HTTP API key for sending email verification & password reset emails |
| `EMAIL_FROM` | Optional (dev) / **Yes** (live email) | Verified sender address, e.g. `EcoWeave Technologies <no-reply@yourdomain.org>` |
| `RAZORPAY_KEY_ID` | Optional / **Yes** (paid courses) | Razorpay server API Key ID |
| `RAZORPAY_KEY_SECRET` | Optional / **Yes** (paid courses) | Razorpay server secret used for HMAC-SHA256 payment verification & refunds |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Optional / **Yes** (paid courses) | Public Razorpay Key ID for browser checkout initialization |
| `S3_ENDPOINT` | Optional / Recommended (prod) | S3-compatible endpoint (AWS S3, Cloudflare R2, MinIO, Backblaze B2) |
| `S3_BUCKET` | Optional / Recommended (prod) | Private object storage bucket name |
| `S3_REGION` | Optional | Storage region (defaults to `auto`) |
| `S3_ACCESS_KEY_ID` | Optional / Recommended (prod) | Object storage access key |
| `S3_SECRET_ACCESS_KEY` | Optional / Recommended (prod) | Object storage secret key (never exposed to browser) |

> If `RESEND_API_KEY` or `EMAIL_FROM` is unset, registration and password reset still store hashed tokens safely in PostgreSQL, and development logs preview the link in server console output instead of pretending an external email was sent.

## 2. Database Migration & Role Seeding

Once PostgreSQL is reachable at `DATABASE_URL`:

```powershell
# Generate Prisma Client (if not already generated)
npx prisma generate

# Apply database schema migrations
npx prisma migrate dev --name init_auth

# Seed the 5 official roles (STUDENT, MENTOR, AMBASSADOR, PARTNER, ADMIN)
npx tsx prisma/seed-roles.ts

# Optional: Seed public Student Portal catalog (9 internships, 3 courses, 3 research tracks)
# Does NOT create fake student applications, payments, ID cards, or certificates
npx tsx prisma/seed-student-catalog.ts
```

> **File Uploads Note:** `/api/documents/upload` uses `src/lib/storage.ts`. When `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` are configured, files are uploaded to private S3-compatible object storage using AWS SigV4. Otherwise files are stored privately inside gitignored `uploads/` (outside `public/`) and served exclusively through permission-checked `/api/documents/[id]` and `/api/student/files/[id]`.
>
> **Real-Time Notifications Note:** `/notifications` uses visibility-aware polling (every 45s when the tab is active) plus manual refresh. For sub-second push updates at scale, pair with a WebSocket/SSE broker or managed service (e.g., Pusher/Ably/Supabase Realtime).

## 3. Secure Administrator Provisioning

Public administrator registration is **prohibited** at the UI, Zod schema, and API layers. Provision administrator accounts strictly from the CLI:

```powershell
$env:ADMIN_NAME="Primary Administrator"
$env:ADMIN_EMAIL="admin@yourdomain.org"
$env:ADMIN_PASSWORD="ReplaceWithStrong!UniquePassword123"
npx tsx scripts/provision-admin.ts
```

The script requires a 12+ character password with uppercase, lowercase, number, and special character, refuses to overwrite existing users, hashes with bcrypt cost 12, marks `emailVerified`, and writes an `ADMIN_PROVISIONED` audit event.

## 4. Security Architecture Summary

- **Passwords**: Hashed with `bcryptjs` (cost factor 12). Plaintext passwords are never persisted or logged.
- **Verification & Reset Tokens**: 256-bit random tokens (`crypto.randomBytes(32)`); only **SHA-256 digests** are stored in `VerificationToken` and `PasswordResetToken`. Tokens are single-use and time-limited (24h verification / 1h password reset).
- **Session Cookies**: HttpOnly, `SameSite=Lax`, `Secure` in production. "Remember me" switches session validity between 24 hours and 30 days.
- **Server-Side RBAC (Defense in Depth)**:
  - `src/proxy.ts` (Next.js 16 replacement for `middleware.ts`) guards `/student/dashboard`, `/mentor/dashboard`, `/admin/dashboard`, `/ambassador/dashboard`, and `/partner/dashboard`.
  - Every dashboard Server Component (`src/lib/dal.ts` → `requireRole`) and protected API route (`/api/me`, `/api/admin/audit-logs`) re-queries PostgreSQL to verify the user is active and check their current server-stored role.
- **Role Tampering Protection**: Registration strictly validates `accountType` against the 4 public roles (`STUDENT`, `MENTOR`, `AMBASSADOR`, `PARTNER`). Attempts to submit `ADMIN` or inject a `role` field return `403` and log `REGISTER_BLOCKED_ROLE`.
- **Anti-Enumeration**: `/api/auth/forgot-password` and `/api/auth/resend-verification` return identical generic responses whether or not an account matches.
- **Audit Logging**: Events are written to `AuthAuditLog` without ever storing passwords or raw tokens.
- **Open Redirect Protection**: `sanitizeCallbackUrl` allows only safe relative internal paths permitted for the authenticated user's role.

## 5. Production Notes

- Rate limiting in `src/lib/security.ts` uses an in-memory map suitable for single-instance deployments. For horizontally scaled production environments, replace it with Redis/Upstash.
- For OAuth providers added later, `PrismaAdapter(prisma)` and the `Account` / `Session` tables are already configured.

## 6. Verification Checklist (Requires Live PostgreSQL)

The automated unit test script (`npx tsx scripts/verify-auth-logic.ts`) verifies Zod schemas, role-tampering rejection, password hashing, token hashing, redirect sanitization, and RBAC helpers without a database.

Once `DATABASE_URL` is configured locally, verify the full end-to-end flow:

1. Register a Student, Mentor, Ambassador, and Industry Partner via `/register`.
2. Confirm duplicate email returns `409 Conflict` with inline error.
3. Confirm `POST /api/auth/register` with `"accountType": "ADMIN"` returns `403`.
4. Confirm login fails on wrong password and succeeds on correct password.
5. Confirm each role redirects to its matching dashboard (`/student/dashboard`, `/mentor/dashboard`, `/admin/dashboard`, `/ambassador/dashboard`, `/partner/dashboard`).
6. Confirm visiting another role's dashboard redirects to `/unauthorized`, and unauthenticated access redirects to `/login`.
7. Confirm `/api/me` returns `401` when logged out and `/api/admin/audit-logs` returns `403` for non-admin roles.
8. Confirm `/forgot-password` → `/reset-password?token=...` updates the password hash and invalidates the token after single use.
9. Confirm logout clears the session cookie and redirects to `/login`.
