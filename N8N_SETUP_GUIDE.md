# 🔧 n8n Workflow Setup Guide — Pure Digital Clinic

## ⚠️ خطوات ضرورية بعد استيراد الـ Workflow

### 1. إنشاء Credentials

#### Deepgram (TTS/Transcription)
1. اذهب لـ **Settings** → **Credentials** → **New Credential**
2. اختر **HTTP Header Auth**
3. الاسم: `Deepgram API`
4. Header Name: `Authorization`
5. Header Value: `Token YOUR_DEEPGRAM_API_KEY`
6. في node **HTTP Request** (Deepgram) → بدّل Header لـ Credential

#### Stripe
1. اذهب لـ **Settings** → **Credentials** → **New Credential**
2. اختر **HTTP Header Auth**
3. الاسم: `Stripe API`
4. Header Name: `Authorization`
5. Header Value: `Bearer sk_live_YOUR_STRIPE_KEY`
6. في node **HTTP Request1** → بدّل Header لـ Credential

#### Google Gemini
1. اذهب لـ **Settings** → **Credentials** → **New Credential**
2. اختر **Google AI API**
3. أدخل الـ API Key من [Google AI Studio](https://aistudio.google.com/)
4. اربط الـ Credential بـ:
   - `Google Gemini Chat Model`
   - `Transcribe a recording`
   - `Embeddings Google Gemini`

#### Google Calendar
1. اذهب لـ **Settings** → **Credentials** → **New Credential**
2. اختر **Google Calendar OAuth2**
3. اتبع خطوات OAuth2 مع Google Cloud Console
4. اربط بكل الـ Google Calendar nodes

---

### 2. تفعيل Webhook Authentication

بعد استيراد الـ workflow المُصلح:

1. اضغط على **Webhook** node
2. **Authentication**: اختر `Header Auth`
3. **Credential**: أنشئ credential جديد:
   - Name: `N8N Internal API Key`
   - Header Name: `X-API-Key`
   - Header Value: نفس قيمة `N8N_API_KEY` في ملف `.env.local`

---

### 3. الـ Models المُحددة

| Node | Model |
|---|---|
| Google Gemini Chat Model | `models/gemini-1.5-flash-latest` |
| Transcribe a recording | `models/gemini-1.5-flash-latest` |
| Embeddings Google Gemini | `models/gemini-embedding-001` |

---

### 4. Simple Memory Settings

- **Session Key**: `={{ $('Webhook').item.json.body.sessionId || $('Webhook').item.json.body.userId || ('anon-' + $now.toISO()) }}`
- **Context Window Length**: `20` (آخر 20 رسالة)

---

### 5. Pinecone Configuration

1. اذهب لـ **Pinecone Vector Store** node
2. تأكد من:
   - Index Name: اسم الـ index الحقيقي في حسابك
   - Namespace: `dental-clinic` (أو أي namespace تختاره)
3. أنشئ credential جديد لـ Pinecone API

---

### 6. اختبار الـ Workflow

```bash
# Test webhook manually
curl -X POST https://myn8nworspace-659ca77a9faa.herokuapp.com/webhook/Digital%20Dental%20Clinic%20System \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_N8N_API_KEY" \
  -d '{"userId":"test123","sessionId":"sess_abc","message":"مرحبا","language":"ar"}'
```

Expected response:
```json
{
  "role": "assistant",
  "content": "أهلاً بيك في Pure Digital Clinic...",
  "type": "text"
}
```

---

### 7. Environment Variables للـ n8n

في حال استخدام Stripe Secret Key كـ env variable في n8n:

1. في n8n → **Settings** → **Variables**
2. أضف: `STRIPE_SECRET_KEY` = `sk_live_...`
3. الـ workflow المُصلح يستخدم: `={{ $env.STRIPE_SECRET_KEY }}`

---

## ✅ Checklist قبل الـ Production

- [ ] Deepgram credential مُضاف وـ nodes مربوطة بيه
- [ ] Stripe credential مُضاف وـ HTTP Request1 مربوط بيه
- [ ] Google Gemini credential مُضاف ومربوط بكل الـ Gemini nodes
- [ ] Google Calendar OAuth2 مُضاف ومربوط
- [ ] Webhook authentication مُفعّل بـ Header Auth
- [ ] Pinecone credentials مُضافة
- [ ] Session Memory fallback شغّال
- [ ] Test webhook يرجع response صحيح
