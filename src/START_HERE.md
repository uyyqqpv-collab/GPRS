# 🚀 GPRS System - ابدأ من هنا!

> **آخر تحديث:** 18 أكتوبر 2025

---

## 📌 ما هذا المشروع؟

**GPRS** (Graduation Project Recommendation System) - نظام ذكي لمساعدة طلاب تقنية المعلومات في:
- ✅ تحليل أفكار مشاريع التخرج باستخدام AI
- ✅ اقتراح المشرفين المناسبين
- ✅ إدارة الفرق والدعوات
- ✅ عرض ملفات المشرفين وأبحاثهم

---

## ⚡ تشغيل سريع (5 دقائق)

### **الطريقة 1: سكريبت تلقائي (الأسهل) 🎯**

```powershell
# Windows PowerShell
.\QUICK_START.ps1
```

```bash
# macOS/Linux
bash QUICK_START.sh
```

سيقوم السكريبت بـ:
1. ✅ التحقق من Supabase CLI
2. ✅ ربط المشروع
3. ✅ التحقق من المفاتيح
4. ✅ نشر Backend
5. ✅ إضافة مستخدمين تجريبيين
6. ✅ تشغيل Frontend

---

### **الطريقة 2: يدوياً (للمتقدمين) ⚙️**

#### 1️⃣ تثبيت Supabase CLI

**Windows:**
```powershell
npm install -g supabase
```

**macOS:**
```bash
brew install supabase/tap/supabase
```

**Linux:**
```bash
npm install -g supabase
```

---

#### 2️⃣ تسجيل الدخول والربط

```bash
# تسجيل الدخول
supabase login

# ربط المشروع (Project ID: qiniklfuoxykfrfzztie)
supabase link --project-ref qiniklfuoxykfrfzztie
```

---

#### 3️⃣ إضافة المفاتيح

**خيار أ: سكريبت تلقائي**
```powershell
.\ADD_SECRETS.ps1  # Windows
bash ADD_SECRETS.sh # macOS/Linux
```

**خيار ب: يدوياً**
```bash
supabase secrets set MONGODB_URI="mongodb+srv://..."
supabase secrets set GEMINI_API_KEY="AIzaSy..."
```

**📋 راجع:** [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) لقائمة كاملة

---

#### 4️⃣ نشر Backend

```bash
supabase functions deploy make-server
```

انتظر 10-30 ثانية ✅

---

#### 5️⃣ إضافة مستخدمين تجريبيين (اختياري)

```powershell
.\ADD_TEST_USER.ps1  # Windows
bash ADD_TEST_USER.sh # macOS/Linux
```

سيضيف:
- 👨‍🎓 **طالب:** `443200001@stu.bu.edu.sa` / `Test123!`
- 👨‍🏫 **مشرف:** `ahmed.supervisor@bu.edu.sa` / `Supervisor123!`

---

#### 6️⃣ تشغيل Frontend

```bash
npm install
npm run dev
```

افتح: **http://localhost:5173** 🎉

---

## ❌ مواجهة مشاكل؟

### **⭐ خطأ: "403 Forbidden" (الأهم!)**

```powershell
# ⚠️ لا يمكن النشر من داخل Figma Make!
# استخدم PowerShell الحقيقي على جهازك:

supabase login
supabase link --project-ref qiniklfuoxykfrfzztie
supabase functions deploy make-server
```

👉 **دليل كامل:** [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md) | [FIX_403_ERROR.md](FIX_403_ERROR.md) (English)

---

### **خطأ: "Incorrect email or password"**

```powershell
# الحل السريع
supabase functions deploy make-server
.\ADD_TEST_USER.ps1
```

👉 **دليل كامل:** [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md)

---

### **خطأ: "Failed to generate embedding"**

```powershell
# الحل السريع
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"
supabase functions deploy make-server
```

👉 **دليل كامل:** [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md)

---

👉 **جميع الحلول:** [حلول_سريعة.md](حلول_سريعة.md) | [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

### **خطأ: "Failed to fetch"**

**السبب:** Backend غير منشور أو غير متاح

**الحل:**
```bash
# تحقق من حالة Functions
supabase functions list

# يجب أن ترى: make-server (ACTIVE)
# إذا لم يكن موجود:
supabase functions deploy make-server
```

---

### **خطأ: "MongoDB connection failed"**

**الحل:**
1. اذهب إلى [MongoDB Atlas](https://cloud.mongodb.com)
2. **Network Access** → **Add IP Address** → `0.0.0.0/0`
3. انتظر دقيقة واحدة
4. أعد نشر Backend

---

## 📚 مستندات مفصلة

| الملف | الوصف | الوقت |
|-------|-------|-------|
| [حلول_سريعة.md](حلول_سريعة.md) | **ابدأ هنا** - حلول سريعة لجميع المشاكل | 1-2 دقيقة |
| ⭐ [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md) | **مهم!** حل خطأ 403 عند النشر | 3 دقائق |
| [FIX_403_ERROR.md](FIX_403_ERROR.md) | Fix 403 deployment error (English) | 3 minutes |
| [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md) | حل "Incorrect email or password" | 3 دقائق |
| [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md) | حل "Failed to generate embedding" | 2 دقيقة |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | دليل شامل لجميع الأخطاء | عند الحاجة |
| [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) | دليل الإعداد الكامل | 15-20 دقيقة |
| [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) | قائمة المفاتيح المطلوبة | 5 دقائق |
| [DOCUMENTATION_COMPLETE.md](DOCUMENTATION_COMPLETE.md) | التوثيق الكامل للنظام | للمطورين |

---