# 🔐 دليل أمان n8n — Pure Digital Clinic
## إصلاحات ضرورية قبل أي deployment

---

## 🚨 المشكلة الأولى — Stripe Secret Key مكشوفة

### الخطر:
الـ HTTP Request1 node (Stripe payment) يحتوي على:
```
Authorization: bearer sk_test_51Slxq8CNfrfd...
```
أي شخص يرى الـ workflow JSON يجد الـ key كاملة.

### الحل الصحيح خطوة بخطوة:

**في n8n:**
1. اذهب إلى **Settings → Credentials → Add Credential**
2. اختر نوع: **HTTP Header Auth**
3. اسم الـ Credential: `Stripe API`
4. Header Name: `Authorization`
5. Header Value: `Bearer sk_live_YOUR_REAL_KEY_HERE`
6. احفظ

**في الـ Workflow:**
1. افتح `HTTP Request1` node (Stripe)
2. في تبويب **Authentication**
3. غير من `None` إلى `Predefined Credential Type`
4. اختر `Stripe API` الذي أنشأته
5. احذف الـ header اليدوي القديم
6. احفظ الـ Workflow وأعد تصديره — الـ key لن تظهر

---

## 🚨 المشكلة الثانية — Deepgram API Key مكشوفة

### الخطر:
الـ HTTP Request (TTS node) يحتوي على:
```
Token: 6ec80ae0c40fe4757558205c...
```

### الحل:
1. **Settings → Credentials → Add Credential → HTTP Header Auth**
2. اسم: `Deepgram API`
3. Header Name: `Authorization`
4. Header Value: `Token YOUR_DEEPGRAM_KEY`
5. في كل Deepgram node → استخدم هذا الـ Credential

---

## ⚠️ المشكلة الثالثة — Webhook بدون Authentication

### الخطر:
الـ Webhook node مفتوح — أي شخص يعرف الـ URL يمكنه إرسال requests وهمية.

### الحل:
في n8n Webhook node:
1. اذهب إلى **Authentication**
2. اختر **Header Auth**
3. Header Name: `X-API-Key`
4. Header Value: نفس قيمة `N8N_API_KEY` في ملف `.env.local`

**مثال:**
```
N8N_API_KEY=my-secure-random-key-here-32-chars
```

---

## ⚠️ المشكلة الرابعة — SessionId بدون Fallback

### الخطر:
في Simple Memory node:
```javascript
={{ $('Webhook').item.json.body.sessionId }}
```
إذا جاء `sessionId` بقيمة null، **كل المستخدمين يشاركون نفس الذاكرة** ويرون محادثات بعضهم.

### الحل — غيّر Expression إلى:
```javascript
={{ $('Webhook').item.json.body.sessionId || $('Webhook').item.json.body.userId || 'anon-' + Date.now() }}
```

---

## ⚠️ المشكلة الخامسة — Gemini Model غير محدد

### الخطر:
الـ Google Gemini nodes تعمل بـ model = `?` — غير محدد → inconsistency في الأداء.

### الحل:
في كل Gemini node:
- **AI Model:** `gemini-2.0-flash` (الأفضل للسرعة)
- أو: `gemini-1.5-pro` (الأفضل للجودة)

---

## ⚠️ المشكلة السادسة — Pinecone Index Name Hardcoded

### الخطر:
الـ index name محدد كـ `workspace1234` داخل الـ workflow. إذا تغير الاسم → فشل.

### الحل:
1. في n8n → **Settings → Variables** (أو Environment Variables)
2. أضف: `PINECONE_INDEX=your-actual-index-name`
3. في الـ Pinecone node استخدم: `={{ $vars.PINECONE_INDEX }}`

---

## ✅ Checklist قبل Production

```
□ Stripe key في Credentials (ليس في workflow JSON)
□ Deepgram key في Credentials
□ Webhook Authentication مفعّل (Header Auth)
□ SessionId fallback مضاف
□ Gemini model محدد (gemini-2.0-flash)
□ Pinecone index name من Variables
□ n8n URL في .env.local صحيح
□ N8N_API_KEY نفس القيمة في .env.local وn8n Webhook
□ اختبار webhook من Next.js → n8n يعمل
□ اختبار Stripe webhook → تحديث appointment
```

---

## 🔧 اختبار الـ Webhook بعد الإصلاح

```bash
# من terminal — اختبر إن الـ webhook يرفض requests بدون API key
curl -X POST https://myn8nworspace-659ca77a9faa.herokuapp.com/webhook/Digital%20Dental%20Clinic%20System \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
# يجب أن يرجع 401 Unauthorized

# اختبر مع API key صحيح
curl -X POST https://myn8nworspace-659ca77a9faa.herokuapp.com/webhook/Digital%20Dental%20Clinic%20System \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key-here" \
  -d '{"sessionId": "test123", "userId": "user1", "message": "hello"}'
# يجب أن يرجع response من AI
```

---

## 📋 تصدير الـ Workflow بأمان

بعد نقل الـ credentials:
1. **File → Download** — الـ JSON الجديد لن يحتوي على أي secrets
2. يمكن حفظه في Git بأمان
3. لإعادة import: أضف الـ Credentials يدوياً في n8n الجديد

---

*تم إنشاء هذا الدليل تلقائياً — Pure Digital Clinic Security Guide v4.0*
