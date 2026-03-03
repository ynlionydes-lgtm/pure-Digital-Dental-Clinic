# 🦷 Pure Digital Clinic — AI-Powered Dental Booking System

![Version](https://img.shields.io/badge/version-4.0-blue) ![Next.js](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![Prisma](https://img.shields.io/badge/Prisma-ORM-green)

---

## 📋 نظرة عامة

Pure Digital Clinic هو تطبيق حجز مواعيد طب أسنان متكامل يعمل بالذكاء الاصطناعي. يتيح للمرضى التحدث مع AI assistant لحجز المواعيد، والدفع عبر Stripe، وتتبع مواعيدهم.

---

## 🏗️ Architecture

```
User → Next.js Frontend
     → Next.js API Routes (REST)
     → PostgreSQL (via Prisma)
     → n8n Webhook (AI Agent)
       → OpenAI / Gemini
       → Pinecone (RAG)
       → Stripe (Payment)
       → Google Calendar
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18.17+
- PostgreSQL 14+
- npm or yarn

### 2. Installation

```bash
git clone https://github.com/your-org/pure-digital-clinic
cd pure-digital-clinic
npm install
```

### 3. Environment Variables

```bash
cp .env.example .env.local
```

أملأ المتغيرات التالية:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/pure_clinic"

# NextAuth
NEXTAUTH_SECRET="your-secret-here-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# n8n
N8N_WEBHOOK_URL="https://myn8nworspace-659ca77a9faa.herokuapp.com/webhook/Digital Dental Clinic System"
N8N_API_KEY="your-secure-api-key"
N8N_PAYMENT_WEBHOOK_URL="https://myn8nworspace-659ca77a9faa.herokuapp.com/webhook/payment-success"

# Internal Scheduled Jobs (Reminder Engine)
REMINDER_CRON_SECRET="strong-random-secret-min-32-chars"
REMINDER_WINDOW_HOURS="24"
REMINDER_BATCH_SIZE="100"

# Redis Rate Limiting (recommended for production)
UPSTASH_REDIS_REST_URL="https://your-instance.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"

# Sentry Monitoring (optional but recommended)
SENTRY_DSN="https://examplePublicKey@o0.ingest.sentry.io/0"
NEXT_PUBLIC_SENTRY_DSN="https://examplePublicKey@o0.ingest.sentry.io/0"
SENTRY_ORG="your-sentry-org"
SENTRY_PROJECT="your-sentry-project"

# Web Push (VAPID)
NEXT_PUBLIC_VAPID_PUBLIC_KEY="your-public-vapid-key"
VAPID_PRIVATE_KEY="your-private-vapid-key"
VAPID_SUBJECT="mailto:admin@pureclinic.com"
```

### 4. Database Setup

```bash
npx prisma generate
npx prisma migrate deploy
# أو في Development:
npx prisma db push
```

### 5. Run

```bash
npm run dev
# → http://localhost:3000
```

---

## 📁 Project Structure

```
├── app/
│   ├── (dashboard)/          # Protected user pages
│   │   ├── chat/             # AI Chat interface
│   │   ├── dashboard/        # User dashboard
│   │   ├── appointments/     # Appointments management
│   │   └── settings/         # User settings
│   ├── admin/                # Admin-only pages (role: ADMIN)
│   │   ├── page.tsx          # Admin dashboard
│   │   ├── users/            # User management
│   │   ├── complaints/       # Complaints management
│   │   ├── appointments/     # Admin appointments management
│   │   └── analytics/        # Analytics & charts
│   ├── api/
│   │   ├── auth/             # NextAuth + register + forgot/reset password
│   │   ├── user/             # Profile, stats, revenue, change-password
│   │   ├── appointments/     # CRUD appointments
│   │   ├── prescriptions/    # Upload + list + delete prescriptions
│   │   ├── complaints/       # CRUD complaints
│   │   ├── notifications/    # User notifications (read/unread)
│   │   ├── push/             # Web push subscribe/test endpoints
│   │   ├── chat/             # AI chat with rate limiting
│   │   ├── admin/            # Admin-only APIs
│   │   ├── internal/         # Token-protected scheduled jobs
│   │   └── stripe/           # Checkout + Webhook
│   └── auth/                 # Login, Register, Forgot/Reset Password
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── stats-cards.tsx       # Dashboard stats
│   ├── revenue-chart.tsx     # Real revenue chart
│   └── appointments-table.tsx
├── lib/
│   ├── auth.ts               # NextAuth config
│   ├── prisma.ts             # Prisma client singleton
│   ├── store.ts              # Global state (theme, language)
│   ├── utils.ts              # Tailwind utilities
│   └── sanitize.ts           # XSS sanitization
├── hooks/
│   ├── use-count-up.ts       # Animated counter (IntersectionObserver)
│   └── use-toast.ts
├── types/
│   └── next-auth.d.ts        # TypeScript types for NextAuth session
├── prisma/
│   └── schema.prisma         # Database schema
└── middleware.ts             # Route protection + Brute Force protection
```

---

## 🔒 Security Features

| Feature | Implementation |
|---|---|
| Password Hashing | bcrypt cost factor 12 |
| Session Management | NextAuth JWT |
| Brute Force Protection | Rate limiting 10 attempts / 15 min |
| Webhook Security | Stripe signature verification |
| XSS Prevention | Input sanitization + React escaping |
| SQL Injection | Prisma ORM (parameterized queries) |
| CSRF | NextAuth built-in protection |
| Soft Delete | deletedAt field — data never lost |
| Audit Log | AuditLog model — every admin action |
| Security Headers | CSP, HSTS, X-Frame-Options, etc. |
| Rate Limiting | Chat: 15 msg/min, Login: 10 attempts/15 min |
| Input Validation | Zod schemas on all API endpoints |

---

## 🤖 n8n Workflow Setup

### Securing API Keys

⚠️ **مهم:** لا تحفظ الـ API keys في الـ workflow JSON مباشرة.

1. افتح n8n → **Settings** → **Credentials**
2. أضف Credentials:
   - **Stripe**: `HTTP Header Auth` → `Authorization: Bearer sk_live_...`
   - **Deepgram**: `HTTP Header Auth` → `Token: YOUR_KEY`
   - **Gemini**: `Google AI API` credential
3. في كل HTTP Request node → استخدم الـ Credential بدل hardcoded key

### Webhook Authentication

في n8n Webhook node:
- Authentication: `Header Auth`
- Header Name: `X-API-Key`
- Header Value: نفس `N8N_API_KEY` في `.env`

### Reminder Cron Call (Optional via n8n Cron)

يمكنك تشغيل reminder engine كل 15-30 دقيقة عبر HTTP Request node:

- Method: `POST`
- URL: `https://your-domain.com/api/internal/reminders`
- Header: `Authorization: Bearer REMINDER_CRON_SECRET`
- المتوقع: JSON فيه `sent`, `skipped`, `scanned`

### Manual Reminder Run (Admin)

- Endpoint: `POST /api/admin/reminders/run`
- Access: authenticated admin user only

### Memory SessionId Fallback

في Simple Memory node:
```javascript
={{ $('Webhook').item.json.body.sessionId || $('Webhook').item.json.body.userId || 'anonymous-' + Date.now() }}
```

---

## 💳 Stripe Setup

### Local Testing (Stripe CLI)

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Webhook Events to Register

في Stripe Dashboard → Webhooks → Add endpoint:
- `checkout.session.completed`
- `payment_intent.payment_failed`

---

## 👥 Roles

| Role | Access |
|---|---|
| `USER` | Dashboard, Chat, Appointments, Settings |
| `ADMIN` | Everything + `/admin/*` routes |

لإنشاء Admin user:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
```

---

## 📊 Database

### Key Tables

- `User` — المستخدمون (passwordHash, isActive, deletedAt)
- `Appointment` — المواعيد (status, paymentStatus, stripeSessionId)
- `ChatSession` + `Message` — محادثات AI
- `Complaint` — الشكاوى (priority, status, adminNotes)
- `Prescription` — ملفات الروشتات المرفوعة
- `Notification` — الإشعارات داخل النظام
- `AuditLog` — سجل كل العمليات الإدارية
- `VerificationToken` — رموز إعادة تعيين كلمة المرور

ملاحظات جديدة:
- `User.onboardingSeen` لتجربة onboarding تظهر مرة واحدة.
- `Appointment.reminderSent` + `reminderSentAt` لضمان إرسال التذكير مرة واحدة (idempotent).

### Migrations

```bash
# Create migration
npx prisma migrate dev --name your_migration_name

# Apply in production
npx prisma migrate deploy
```

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
vercel --prod
```

Environment variables → Vercel Dashboard → Settings → Environment Variables

### Sentry Setup (Optional)

```bash
npm run sentry:wizard
```

ثم اضبط `SENTRY_DSN` و `NEXT_PUBLIC_SENTRY_DSN` في بيئة التشغيل.

---

## 🧪 Testing

```bash
# Unit tests
npm run test:unit

# E2E baseline
npm run test:e2e
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm ci --only=production
RUN npx prisma generate
RUN npm run build
CMD ["npm", "start"]
```

---

## 📝 TODO (Next Phase)

- [x] Push notifications (Web Push API)  
- [x] Unit tests (Vitest)
- [x] E2E tests (Playwright baseline)
- [x] Redis-compatible rate limiting (Upstash + fallback)
- [x] Sentry error monitoring baseline
- [x] Admin appointment management UI

---

## 📄 License

Private — Pure Digital Clinic © 2025
