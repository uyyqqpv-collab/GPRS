# 🔧 دليل استكشاف الأخطاء - GPRS System

## 📋 فهرس الأخطاء الشائعة

1. [❌ Deployment Error 403 (Forbidden)](#-خطأ-deployment-error-403-forbidden)
2. [❌ Incorrect email or password](#-خطأ-incorrect-email-or-password)
3. [❌ Failed to generate embedding](#-خطأ-failed-to-generate-embedding)
4. [❌ Failed to fetch](#-خطأ-failed-to-fetch)
5. [❌ MongoDB connection failed](#-خطأ-mongodb-connection-failed)
6. [❌ Invalid email format](#-خطأ-invalid-email-format)

---

## ❌ خطأ: "Deployment Error 403 (Forbidden)"

### السبب:
- محاولة النشر من داخل Figma Make (غير مسموح)
- لم تسجل دخول إلى Supabase CLI
- Access Token منتهي أو خاطئ
- المشروع غير مربوط بشكل صحيح

### الحل السريع:

**⚠️ مهم:** لا يمكن النشر من داخل Figma Make! يجب استخدام Terminal الحقيقي.

```powershell
# 1. افتح PowerShell على جهازك (ليس في Figma)
# Win+X → Windows PowerShell

# 2. انتقل لمجلد المشروع
cd "C:\path\to\your\project"

# 3. تسجيل دخول
supabase login

# 4. ربط المشروع
supabase link --project-ref qiniklfuoxykfrfzztie

# 5. النشر
supabase functions deploy make-server
```

### **📖 دليل مفصل:** [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md)

---

## ❌ خطأ: "Incorrect email or password"

### السبب:
- Backend غير منشور
- MongoDB غير متصل
- لا يوجد مستخدمين في قاعدة البيانات
- بيانات خاطئة

### الحل السريع:

```powershell
# 1. نشر Backend
supabase functions deploy make-server

# 2. إضافة مستخدم تجريبي
.\ADD_TEST_USER.ps1

# 3. تسجيل دخول
# البريد: 443200001@stu.bu.edu.sa
# كلمة المرور: Test123!
```

### **📖 دليل مفصل:** [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md)

---

## ❌ خطأ: "Failed to generate embedding"

### السبب:
- مفتاح Gemini API غير موجود أو خاطئ
- Quota منتهية
- Gemini API غير مفعّل

### الحل السريع:

```powershell
# 1. التحقق من المفاتيح
supabase secrets list

# 2. إضافة/تحديث مفتاح Gemini
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"

# 3. إعادة النشر
supabase functions deploy make-server
```

### اختبار المفتاح:

```powershell
# Windows PowerShell
$apiKey = "AIzaSyXXXXXXXXXXXXXXXXXXXX"
Invoke-RestMethod -Uri "https://generativelanguage.googleapis.com/v1beta/models?key=$apiKey"
```

**النتيجة المتوقعة:**
```json
{
  "models": [...]
}
```

### **📖 دليل مفصل:** [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md)

---

## ❌ خطأ: "Failed to fetch"

### السبب:
- Backend غير متاح
- Function غير منشور
- مشكلة في الشبكة

### الحل:

```powershell
# 1. تحقق من حالة Functions
supabase functions list

# يجب أن ترى: make-server (ACTIVE)

# 2. إعادة النشر
supabase functions deploy make-server

# 3. اختبار Backend
$projectId = "qiniklfuoxykfrfzztie"
Invoke-RestMethod -Uri "https://$projectId.supabase.co/functions/v1/make-server-287cd10c/health"
```

**النتيجة المتوقعة:**
```json
{
  "status": "ok"
}
```

---

## ❌ خطأ: "MongoDB connection failed"

### السبب:
- MongoDB URI خاطئ
- Network Access غير مفتوح
- قاعدة البيانات غير موجودة

### الحل:

#### **1. التحقق من MongoDB Atlas:**

1. اذهب إلى [MongoDB Atlas](https://cloud.mongodb.com)
2. **Database Access** → تأكد من وجود مستخدم
3. **Network Access** → تأكد من وجود `0.0.0.0/0`
4. **Database** → **Browse Collections** → تحقق من Collections

#### **2. تحديث Connection String:**

```powershell
# احصل على Connection String جديد من MongoDB
# Database → Connect → Drivers → انسخ Connection String

supabase secrets set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"

# إعادة النشر
supabase functions deploy make-server
```

#### **3. التحقق من Logs:**

```powershell
supabase functions logs make-server
```

ابحث عن:
- ❌ `MongoServerError: bad auth`
- ❌ `MongoNetworkError`

---

## ❌ خطأ: "Invalid email format"

### السبب:
صيغة البريد الإلكتروني خاطئة

### الحل:

**للطلاب:**
- يجب أن يبدأ برقم الطالب وينتهي بـ `@stu.bu.edu.sa`
- ✅ صحيح: `443200001@stu.bu.edu.sa`
- ❌ خطأ: `ahmed@stu.bu.edu.sa`

**للمشرفين:**
- يجب أن ينتهي بـ `@bu.edu.sa` بدون أرقام في البداية
- ✅ صحيح: `ahmed.ali@bu.edu.sa`
- ❌ خطأ: `443200001@bu.edu.sa`

---

## 🔧 أدوات التشخيص

### **1. عرض Logs مباشرة:**

```powershell
# آخر 50 سطر
supabase functions logs make-server

# متابعة مباشرة
supabase functions logs make-server --tail
```

---

### **2. التحقق من المفاتيح:**

```powershell
supabase secrets list
```

**يجب أن ترى:**
```
GEMINI_API_KEY
MONGODB_URI
```

---

### **3. اختبار Backend:**

```powershell
$projectId = "qiniklfuoxykfrfzztie"

# Test Health
Invoke-RestMethod -Uri "https://$projectId.supabase.co/functions/v1/make-server-287cd10c/health"

# Test Projects
$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbmlrbGZ1b3h5a2ZyZnp6dGllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0NTM4MjksImV4cCI6MjA3NjAyOTgyOX0.xFosY5ziHZpgtdOoS-3oPr2aRLkv9nYRiO-YTgBLf3g"

Invoke-RestMethod `
  -Uri "https://$projectId.supabase.co/functions/v1/make-server-287cd10c/projects" `
  -Headers @{"Authorization"="Bearer $anonKey"}
```

---

### **4. إعادة النشر الكاملة:**

```powershell
# حذف Function القديم
supabase functions delete make-server

# إعادة النشر
supabase functions deploy make-server

# إضافة مستخدمين
.\ADD_TEST_USER.ps1
```

---

## 📋 Checklist كامل

قبل استخدام النظام، تأكد من:

### Backend:
- [ ] ✅ Supabase CLI مثبت: `supabase --version`
- [ ] ✅ تسجيل دخول: `supabase login`
- [ ] ✅ ربط المشروع: `supabase link --project-ref qiniklfuoxykfrfzztie`
- [ ] ✅ المفاتيح مضافة: `supabase secrets list`
- [ ] ✅ Backend منشور: `supabase functions deploy make-server`
- [ ] ✅ Backend يعمل: اختبر `/health`

### MongoDB:
- [ ] ✅ Cluster موجود ونشط
- [ ] ✅ Database User موجود
- [ ] ✅ Network Access: `0.0.0.0/0` مضاف
- [ ] ✅ Collections موجودة: `users`, `Graduation Projects BU`, `Supervisor`
- [ ] ✅ MONGODB_URI صحيح

### Gemini AI:
- [ ] ✅ GEMINI_API_KEY مضاف
- [ ] ✅ API key صحيح (اختبر بـ curl)
- [ ] ✅ Generative Language API مفعّل
- [ ] ✅ Quota متاح

### Frontend:
- [ ] ✅ `npm install` تم
- [ ] ✅ `/utils/supabase/info.tsx` محدّث
- [ ] ✅ `npm run dev` يعمل
- [ ] ✅ التطبيق يفتح على `http://localhost:5173`

---

## 🆘 مازلت تواجه مشاكل؟

### **خيار 1: استخدام سكريبت شامل**

```powershell
.\QUICK_START.ps1
```

سيقوم بـ:
1. ✅ التحقق من Supabase CLI
2. ✅ ربط المشروع
3. ✅ التحقق من المفاتيح
4. ✅ نشر Backend
5. ✅ إضافة مستخدمين تجريبيين
6. ✅ تشغيل Frontend

---

### **خيار 2: إعادة تشغيل كاملة**

```powershell
# 1. إيقاف Frontend (Ctrl+C)

# 2. حذف Function
supabase functions delete make-server

# 3. إعادة ربط المشروع
supabase link --project-ref qiniklfuoxykfrfzztie

# 4. إضافة المفاتيح
supabase secrets set MONGODB_URI="mongodb+srv://..."
supabase secrets set GEMINI_API_KEY="AIzaSy..."

# 5. النشر
supabase functions deploy make-server

# 6. إضافة مستخدمين
.\ADD_TEST_USER.ps1

# 7. التشغيل
npm run dev
```

---

### **خيار 3: جمع معلومات للمساعدة**

إذا استمرت المشكلة، اجمع:

```powershell
# 1. حالة Functions
supabase functions list > debug_info.txt

# 2. المفاتيح (بدون القيم)
supabase secrets list >> debug_info.txt

# 3. آخر 50 سطر من Logs
supabase functions logs make-server >> debug_info.txt

# 4. معلومات النظام
node --version >> debug_info.txt
npm --version >> debug_info.txt
supabase --version >> debug_info.txt
```

---

## 📚 دلائل إضافية

| الملف | الوصف |
|-------|-------|
| [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md) | حل مشكلة "Incorrect email or password" |
| [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md) | حل مشكلة "Failed to generate embedding" |
| [START_HERE.md](START_HERE.md) | دليل البداية السريعة |
| [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) | دليل الإعداد الكامل |
| [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) | قائمة المفاتيح المطلوبة |

---

## 💡 نصائح عامة

1. **دائماً تحقق من Logs** - معظم المشاكل واضحة في الـ Logs
2. **تأكد من نشر Backend** - بعد أي تغيير في المفاتيح
3. **استخدم مستخدمين تجريبيين** - للاختبار السريع
4. **لا تشارك المفاتيح** - احتفظ بها سرية
5. **راجع المستندات** - معظم الحلول موجودة

---

**بالتوفيق! 🚀**

إذا اتبعت هذا الدليل، يجب أن يعمل النظام بشكل كامل إن شاء الله.
