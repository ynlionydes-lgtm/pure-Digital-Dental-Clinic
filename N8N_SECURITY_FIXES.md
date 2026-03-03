# 🔐 إصلاحات أمنية لـ n8n Workflow

## المشكلة 1: Stripe Secret Key مكشوفة في الـ Workflow JSON

### المشكلة:
في الـ HTTP Request1 node (Stripe payment link tool)، الـ authorization header يحتوي على:
```
bearer sk_test_51Slxq8CNfrfdRa68...
```
الـ Secret Key مكشوفة نص في الـ workflow JSON.

### الخطر:
- أي حد يشوف الـ workflow JSON هيلاقي الـ Stripe key
- لو اتنقل المشروع لـ production مع نفس الـ key، ده كارثي

### الحل الصحيح في n8n:
1. روح **n8n → Settings → Credentials**
2. اعمل New Credential → **Stripe Account**
3. احط الـ API Key هناك
4. في الـ HTTP Request node، غير الـ Authorization header من:
   - `bearer sk_test_51Slxq8...` (hardcoded)
   إلى:
   - استخدم Stripe credential المحفوظة مباشرة

أو بديل مؤقت:
- اعمل Custom credential من نوع **Generic Credential**
- اضيف Header Authentication بالـ API key
- استخدمه في الـ HTTP Request بدل hardcoding

---

## المشكلة 2: Memory SessionId Fallback

### المشكلة:
في Simple Memory node:
```
sessionKey: ={{ $('Webhook').item.json.body.sessionId }}
```

لو `sessionId` جه `null` أو `undefined`، كل المستخدمين هيشتركوا في نفس الـ session memory!

### الحل:
غير الـ sessionKey إلى:
```
={{ $('Webhook').item.json.body.sessionId || $('Webhook').item.json.body.userId || 'default-session' }}
```

ده بيضمن إن كل user عنده memory منفصلة حتى لو sessionId مش موجود.

---

## المشكلة 3: Stripe API في n8n vs Backend

### التوضيح:
الـ workflow الحالي بيعمل Stripe Payment Link مباشرة من n8n.
الـ Backend (pure-dental-complete) بيعمل Stripe Checkout Session.

**الفرق المهم:**
- **Payment Link** (في n8n): رابط دائم، مش مرتبط بـ appointment ID محدد
- **Checkout Session** (في Backend): رابط مؤقت، مرتبط بـ appointmentId في الـ metadata → يتتحقق من الدفع تلقائياً

### التوصية:
استخدم الـ Backend approach (Checkout Session) عشان:
1. الربط بين الدفع والموعد تلقائي
2. Webhook يأكد الموعد بعد الدفع
3. أمان أعلى

في الـ n8n AI Agent، بدل ما يعمل Stripe Link مباشرة، يبعت HTTP Request للـ Backend:
```
POST /api/stripe/create-checkout
Headers: X-API-Key: (N8N_API_KEY)
Body: { userId, userEmail, serviceType, appointmentDate }
Response: { paymentUrl }
```
