# 🔑 قائمة المفاتيح المطلوبة - GPRS System

> **دليل سريع لجميع API Keys والمفاتيح المطلوبة**

---

## ✅ Checklist كامل

### 1️⃣ MongoDB Atlas (قاعدة البيانات)

- [ ] **حساب MongoDB Atlas** - [cloud.mongodb.com](https://cloud.mongodb.com)
- [ ] **Cluster مُنشأ** (Free M0)
- [ ] **Database User مُضاف** (username + password)
- [ ] **Network Access مفتوح** (0.0.0.0/0)
- [ ] **3 Collections مُنشأة:**
  - [ ] `users`
  - [ ] `Graduation Projects BU`
  - [ ] `Supervisor`

**المفتاح المطلوب:**
```bash
MONGODB_URI="mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"
```

**مثال:**
```
mongodb+srv://gprs_admin:MyPass123@cluster0.abcde.mongodb.net/GPRS?retryWrites=true&w=majority
```

---

### 2️⃣ Gemini AI (التحليل الذكي)

- [ ] **حساب Google Cloud** - [console.cloud.google.com](https://console.cloud.google.com)
- [ ] **Gemini API Key تم إنشاؤه** - [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- [ ] **Generative Language API مُفعّل**

**المفتاح المطلوب:**
```bash
GEMINI_API_KEY="AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

**كيفية الحصول عليه:**
1. اذهب إلى [Google AI Studio](https://aistudio.google.com/app/apikey)
2. اضغط "Get API Key"
3. اضغط "Create API key in new project"
4. انسخ المفتاح

**للتحقق من المفتاح:**
افتح في المتصفح:
```
https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=YOUR_KEY
```
يجب أن ترى استجابة JSON (وليس 403 Forbidden).

---

### 3️⃣ Qdrant (Vector Database - اختياري لكن موصى به)

- [ ] **حساب Qdrant Cloud** - [cloud.qdrant.io](https://cloud.qdrant.io)
- [ ] **Cluster مُنشأ** (Free 1GB)
- [ ] **API Key تم إنشاؤه**
- [ ] **Collections مُنشأة:**
  - [ ] `projects2` (vectors: 768, distance: Cosine)
  - [ ] `supervisors2` (vectors: 768, distance: Cosine)

**المفاتيح المطلوبة:**
```bash
QDRANT_URL="https://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.us-east.aws.cloud.qdrant.io:6333"
QDRANT_API_KEY="qdrant_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

**ملاحظة:**
- إذا لم يتم إعداد Qdrant، النظام سيعمل لكن التحليل لن يتضمن مشاريع مشابهة أو مشرفين مقترحين
- للحصول على أفضل نتائج، يجب رفع بيانات المشاريع والمشرفين إلى Qdrant

---

### 4️⃣ Supabase (Backend Hosting)

- [ ] **حساب Supabase** - [supabase.com](https://supabase.com)
- [ ] **Project مُنشأ**
- [ ] **Supabase CLI مُثبت**

**معلومات المشروع المطلوبة:**

```bash
# من Settings → General
PROJECT_ID="abcdefghijklmnop"          # Reference ID
PROJECT_URL="https://xxxxx.supabase.co"

# من Settings → API
ANON_PUBLIC_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."  # احتفظ به سرياً!
```

**استخدامها:**
- `PROJECT_ID` و `ANON_PUBLIC_KEY` → في `/utils/supabase/info.tsx`
- جميع المفاتيح تُضاف تلقائياً كـ Secrets في Supabase

---

## 📋 ملخص المفاتيح

| المفتاح | مصدره | مطلوب؟ | الاستخدام |
|---------|--------|---------|-----------|
| `MONGODB_URI` | MongoDB Atlas | ✅ **إلزامي** | قاعدة البيانات الرئيسية |
| `GEMINI_API_KEY` | Google AI Studio | ✅ **إلزامي** | التحليل الذكي |
| `QDRANT_URL` | Qdrant Cloud | ⭐ موصى به | البحث الذكي في المشاريع |
| `QDRANT_API_KEY` | Qdrant Cloud | ⭐ موصى به | البحث الذكي في المشرفين |
| `SUPABASE_URL` | Supabase | ✅ **إلزامي** | يُضاف تلقائياً |
| `SUPABASE_ANON_KEY` | Supabase | ✅ **إلزامي** | يُضاف تلقائياً |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | ✅ **إلزامي** | يُضاف تلقائياً |

---

## 🚀 طريقة إضافة المفاتيح

### الطريقة 1: استخدام السكريبت التلقائي (موصى به)

**Windows:**
```powershell
powershell -ExecutionPolicy Bypass .\ADD_SECRETS.ps1
```

**macOS/Linux:**
```bash
bash ADD_SECRETS.sh
```

السكريبت سيطلب منك:
1. MongoDB URI
2. Gemini API Key
3. Qdrant URL
4. Qdrant API Key

ثم يضيفها تلقائياً إلى Supabase.

---

### الطريقة 2: يدوياً

```bash
# 1. تسجيل الدخول
supabase login

# 2. ربط المشروع
supabase link --project-ref YOUR_PROJECT_ID

# 3. إضافة المفاتيح واحداً تلو الآخر
supabase secrets set MONGODB_URI="mongodb+srv://..."
supabase secrets set GEMINI_API_KEY="AIzaSy..."
supabase secrets set QDRANT_URL="https://..."
supabase secrets set QDRANT_API_KEY="qdrant_..."

# 4. التحقق
supabase secrets list
```

---

### الطريقة 3: من Supabase Dashboard

1. اذهب إلى [Supabase Dashboard](https://supabase.com/dashboard)
2. اختر مشروعك
3. اذهب إلى **Edge Functions** → **Manage Secrets**
4. أضف كل مفتاح على حدة

---

## ✅ التحقق من المفاتيح

بعد إضافة المفاتيح، تحقق:

```bash
# عرض قائمة المفاتيح
supabase secrets list
```

يجب أن ترى:
```
┌──────────────────────────┬──────────────┐
│ NAME                     │ VALUE        │
├──────────────────────────┼──────────────┤
│ GEMINI_API_KEY           │ se******     │
│ MONGODB_URI              │ se******     │
│ QDRANT_API_KEY           │ se******     │
│ QDRANT_URL               │ se******     │
│ SUPABASE_ANON_KEY        │ se******     │
│ SUPABASE_DB_URL          │ se******     │
│ SUPABASE_SERVICE_ROLE_KEY│ se******     │
│ SUPABASE_URL             │ se******     │
└──────────────────────────┴──────────────┘
```

**⚠️ مهم:**
- القيم تظهر مخفية للأمان
- لا يمكن قراءة القيم بعد إضافتها
- للتعديل، استخدم `supabase secrets set` مرة أخرى

---

## 🧪 اختبار المفاتيح

### Test 1: MongoDB
```bash
# في MongoDB Atlas
# 1. اذهب إلى Clusters → Connect → Drivers
# 2. انسخ Connection String
# 3. جربه في MongoDB Compass
```

### Test 2: Gemini AI
```bash
curl -X POST \
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=YOUR_GEMINI_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"contents":[{"parts":[{"text":"مرحبا"}]}]}'
```

### Test 3: Qdrant
```bash
curl -X GET \
  'https://YOUR_QDRANT_URL/collections' \
  -H 'api-key: YOUR_QDRANT_KEY'
```

### Test 4: Supabase Backend
```bash
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-287cd10c/health
```

---

## 🔐 الأمان

### ✅ افعل:
- احتفظ بالمفاتيح في مكان آمن (Password Manager)
- لا تشارك المفاتيح مع أي شخص
- استخدم مفاتيح مختلفة للتطوير والإنتاج
- أضف المفاتيح في Supabase Secrets فقط (وليس في الكود)

### ❌ لا تفعل:
- **أبداً** لا ترفع المفاتيح على GitHub
- **أبداً** لا تكتب المفاتيح في الكود مباشرة
- لا تشارك Service Role Key مع Frontend
- لا تترك المفاتيح في ملفات `.env` عامة

---

## 📞 المساعدة

### إذا واجهت مشكلة:

1. **MongoDB لا يتصل:**
   - تحقق من Network Access في MongoDB Atlas
   - تأكد من إضافة `0.0.0.0/0`

2. **Gemini API لا يعمل:**
   - تحقق من صحة API Key
   - تأكد من تفعيل Generative Language API

3. **Qdrant لا يعمل:**
   - تحقق من Cluster URL (يجب أن ينتهي بـ `:6333`)
   - تحقق من API Key

4. **Supabase Secrets لا تظهر:**
   - تأكد من ربط المشروع: `supabase link`
   - أعد تسجيل الدخول: `supabase logout` ثم `supabase login`

---

## 🎯 الخطوات التالية

بعد إضافة جميع المفاتيح:

1. ✅ انشر Backend:
   ```bash
   supabase functions deploy make-server
   ```

2. ✅ حدّث `/utils/supabase/info.tsx`

3. ✅ شغل Frontend:
   ```bash
   npm run dev
   ```

4. ✅ اختبر النظام:
   - سجل دخول
   - جرب AI Analysis
   - تحقق من النتائج

---

**تم إعداد هذا الدليل بـ ❤️ لجامعة الباحة 🇸🇦**
