# Pure Digital Clinic - Setup Guide
## دليل إعداد المشروع خطوة بخطوة

---

## 📁 هيكل المشروع الكامل

```
pure-digital-clinic/
├── app/
│   ├── (dashboard)/          # User pages (protected)
│   │   ├── chat/             ✅ ربط حقيقي مع n8n webhook
│   │   ├── appointments/     ✅ يجيب من DB
│   │   ├── dashboard/        ✅ stats حقيقية
│   │   └── settings/         ✅ بيحفظ في DB
│   ├── admin/                # Admin pages (ADMIN role only)
│   │   ├── page.tsx          ✅ stats من Stripe + DB
│   │   ├── users/            ✅ إدارة المستخدمين
│   │   ├── analytics/        ✅ charts من Stripe
│   │   └── complaints/       ✅ إدارة الشكاوى
│   ├── auth/
│   │   ├── login/            ✅ NextAuth credentials + Google
│   │   └── register/         ✅ إنشاء حساب حقيقي
│   ├── payment/
│   │   └── success/          ✅ صفحة نجاح الدفع
│   └── api/
│       ├── auth/             ✅ NextAuth handler + Register
│       ├── chat/             ✅ n8n webhook integration
│       ├── appointments/     ✅ CRUD كامل
│       ├── complaints/       ✅ إنشاء وجلب
│       ├── stripe/
│       │   ├── create-checkout/ ✅ إنشاء payment link
│       │   └── webhook/      ✅ تأكيد الدفع من Stripe
│       ├── admin/
│       │   ├── stats/        ✅ إحصائيات + Stripe revenue
│       │   └── users/        ✅ إدارة المستخدمين
│       └── user/
│           └── profile/      ✅ جلب وتعديل البروفايل
├── prisma/
│   └── schema.prisma         ✅ Database schema كامل
├── lib/
│   ├── prisma.ts             ✅ DB client
│   ├── auth.ts               ✅ NextAuth config
│   └── store.ts              ✅ (موجود - translations)
├── middleware.ts             ✅ Route protection
└── .env.example              ✅ Template للمتغيرات
```

---

## 🚀 خطوات التشغيل

### الخطوة 1: إعداد قاعدة البيانات (Supabase)

1. روح [supabase.com](https://supabase.com) واعمل حساب مجاني
2. اعمل Project جديد
3. روح **Settings > Database > Connection string > URI**
4. انسخ الـ connection string

### الخطوة 2: إعداد Google OAuth

1. روح [console.cloud.google.com](https://console.cloud.google.com)
2. اعمل Project جديد
3. روح **APIs & Services > Credentials > Create Credentials > OAuth 2.0 Client**
4. Application type: **Web application**
5. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-domain.com/api/auth/callback/google`
6. انسخ Client ID و Client Secret

### الخطوة 3: إعداد Stripe

1. روح [dashboard.stripe.com](https://dashboard.stripe.com)
2. اتأكد إنك في **Test mode**
3. روح **Developers > API Keys** → انسخ Publishable key و Secret key
4. روح **Developers > Webhooks > Add endpoint**:
   - Endpoint URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `payment_intent.payment_failed`
5. انسخ **Signing secret**

### الخطوة 4: إعداد ملف الـ Environment Variables

```bash
cp .env.example .env.local
```

إملأ كل القيم في `.env.local`

### الخطوة 5: تثبيت الـ Dependencies

```bash
npm install
# أو
pnpm install
```

### الخطوة 6: إعداد قاعدة البيانات

```bash
# إنشاء الـ tables في DB
npx prisma db push

# أو لو عايز migrations (أفضل في production)
npx prisma migrate dev --name init
```

### الخطوة 7: تشغيل المشروع

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000)

---

## ⚙️ إعداد n8n

### في الـ n8n Workflow، أضف هذه الـ nodes:

**1. استقبال الطلب من Frontend:**
```
Webhook URL: /webhook/Digital Dental Clinic System
Method: POST
Expected Body:
{
  "userId": "string",
  "userName": "string",
  "userEmail": "string",
  "sessionId": "string",
  "type": "text" | "audio",
  "message": "string" (if text),
  "audio": "base64string" (if audio),
  "language": "ar"
}
```

**2. الـ Response يكون بالشكل ده:**
```json
{
  "response": "نص الرد",
  "type": "text",
  "paymentAmount": 450 // اختياري - لو محتاج دفع
}
```

**3. عشان الـ Security، تحقق من الـ Header:**
```
X-API-Key: (قيمة N8N_API_KEY في .env)
```

---

## 🔒 Security Notes

1. **Stripe Webhook**: مبنخترش الـ signature verification أبداً
2. **n8n API Key**: بيمنع أي حد غير الـ frontend يبعت requests
3. **Admin Routes**: محمية بالـ middleware + role check
4. **User Data Isolation**: كل user يشوف بياناته هو بس
5. **Password Hashing**: bcrypt cost factor 12

---

## 📊 Admin Account

عشان تعمل admin account:

```sql
-- شغله في Supabase SQL Editor
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@gmail.com';
```

---

## 🐛 Troubleshooting

**مشكلة: "PrismaClientInitializationError"**
- تأكد من DATABASE_URL صح في .env.local
- شغل `npx prisma db push`

**مشكلة: "next-auth error"**
- تأكد NEXTAUTH_SECRET موجود
- شغل `openssl rand -base64 32` عشان تعمل secret جديد

**مشكلة: Google login مش شغال**
- تأكد Authorized redirect URIs صح
- تأكد GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET صح

**مشكلة: Stripe webhook مش شغال**
- استخدم Stripe CLI للتست local:
  ```bash
  stripe listen --forward-to localhost:3000/api/stripe/webhook
  ```
