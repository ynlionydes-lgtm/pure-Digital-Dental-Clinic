# Pure Digital Clinic — Operations Runbook

## 1) Daily health checks
- Open `/api/user/stats` while authenticated and confirm response time is normal.
- Check Stripe webhook logs for failed signature validations.
- Check server logs for repeated `[Internal Reminders POST]` errors.
- Check Sentry dashboard for new unhandled exceptions and spike alerts.
- Verify rate-limited endpoints are healthy (`/api/chat`, login via middleware).

## 1.1) Core production env (new)
- Rate limiting (Redis):
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
- Sentry monitoring:
  - `SENTRY_DSN`
  - `NEXT_PUBLIC_SENTRY_DSN`
  - `SENTRY_ORG`, `SENTRY_PROJECT`
- Web Push (VAPID):
  - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
  - `VAPID_PRIVATE_KEY`
  - `VAPID_SUBJECT`

## 2) Reminder engine setup
The reminder engine endpoint is:
- `POST /api/internal/reminders`

Manual admin trigger endpoint:
- `POST /api/admin/reminders/run` (requires authenticated `ADMIN` user)

Authorization:
- `Authorization: Bearer <REMINDER_CRON_SECRET>`
- or `x-cron-secret: <REMINDER_CRON_SECRET>`

Recommended schedule:
- Every 15–30 minutes.

Expected response:
- `scanned`: appointments found in current window
- `sent`: reminders successfully created
- `skipped`: already-claimed records (idempotency protection)

Required environment variables:
- `REMINDER_CRON_SECRET`
- `REMINDER_WINDOW_HOURS` (default `24`)
- `REMINDER_BATCH_SIZE` (default `100`, max `200`)

## 3) First-login onboarding flow
- State is stored in `User.onboardingSeen`.
- API:
  - `GET /api/user/onboarding` => fetch state
  - `PATCH /api/user/onboarding` => mark as seen
- Dashboard onboarding card is shown only when `onboardingSeen = false`.

## 4) Prescriptions upload policy
Allowed MIME types:
- `application/pdf`
- `image/jpeg`
- `image/png`
- `image/webp`

Security controls:
- Max size: `8MB`
- File signature validation (PDF/PNG/JPEG/WEBP)
- Randomized stored filename
- Safe deletion path restricted to `public/uploads/prescriptions`

## 5) Deployment checklist
1. Ensure production env vars are set (DB, NextAuth, Stripe, n8n, reminder vars, Redis, Sentry, VAPID).
2. Run:
   - `npx prisma generate`
   - `npx prisma migrate deploy` (or `npx prisma db push` in controlled environments)
   - If push model was newly added, ensure schema includes `PushSubscription`.
3. Deploy app.
4. Trigger reminder endpoint once manually with secret header.
5. Verify a test upcoming appointment produces one in-app notification.
6. Open Settings page, enable push notifications, and send a test push.
7. Validate admin appointments page (`/admin/appointments`) can list and update status.

## 5.1) Post-deploy validation commands
- Type check:
  - `npm run type-check`
- Unit tests:
  - `npm run test:unit`
- E2E baseline:
  - `npm run test:e2e`

## 6) Known operational notes
- On some Windows PowerShell environments, `npm.ps1`/`npx.ps1` may be blocked by execution policy; use `npm.cmd` and `npx.cmd`.
- If local `next build` hangs in terminal, validate with `npm run type-check` and IDE diagnostics, then run build in CI/Vercel for authoritative result.
