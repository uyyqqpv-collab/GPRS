# 🎓 GPRS - Graduation Project Recommendation System

<div align="center">

نظام ذكي لمساعدة طلاب تقنية المعلومات في تحليل أفكار مشاريع التخرج واقتراح المشرفين المناسبين باستخدام الذكاء الاصطناعي

[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Edge_Functions-green)](https://supabase.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-blue)](https://ai.google.dev/)

</div>

---

## ⚡ تشغيل سريع

```bash
# 1. نشر Backend
supabase login
supabase link --project-ref qiniklfuoxykfrfzztie
supabase functions deploy make-server

# 2. إضافة مستخدم تجريبي
.\ADD_TEST_USER.ps1  # Windows
bash ADD_TEST_USER.sh # macOS/Linux

# 3. تشغيل Frontend
npm install
npm run dev
```

👉 **راجع:** [START_HERE.md](START_HERE.md) لدليل كامل خطوة بخطوة

---

## ❌ مواجهة مشاكل؟

### **خطأ "Incorrect email or password"**

```bash
# 1. نشر Backend
supabase functions deploy make-server

# 2. إضافة مستخدم تجريبي
.\ADD_TEST_USER.ps1

# 3. تسجيل دخول بالبيانات التجريبية
# البريد: 443200001@stu.bu.edu.sa
# كلمة المرور: Test123!
```

👉 **دليل كامل:** [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md)

---

### **خطأ "Failed to generate embedding"**

```bash
# 1. تحديث مفتاح Gemini
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"

# 2. إعادة النشر
supabase functions deploy make-server

# 3. اختبار التحليل
npm run dev
```

👉 **دليل كامل:** [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md)

---

👉 **جميع الحلول:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 🌟 المميزات

### للطلاب
- ✅ **تحليل ذكي للأفكار** - تحليل شامل لفكرة المشروع باستخدام Gemini AI
- ✅ **اقتراح المشرفين** - توصية بالمشرفين المناسبين بناءً على التخصص
- ✅ **إدارة الفريق** - دعوة أعضاء وإدارة فريق المشروع (حد أقصى 5 أعضاء)
- ✅ **أرشيف المشاريع** - تصفح المشاريع السابقة والبحث فيها

### للمشرفين
- ✅ **Dashboard خاص** - لوحة تحكم مخصصة للمشرف
- ✅ **ملف شخصي كامل** - عرض الأبحاث والمشاريع
- ✅ **روابط Google Scholar** - ربط مباشر مع الأبحاث

### للجميع
- ✅ **نظام أمان متكامل** - تسجيل دخول محصور بالبريد الجامعي فقط
- ✅ **تصميم عصري** - واجهة جميلة وسهلة الاستخدام
- ✅ **استجابة كاملة** - يعمل على جميع الأجهزة

---

## 📁 هيكل المشروع

```
/
├── components/              # مكونات React
│   ├── Login.tsx           # تسجيل الدخول
│   ├── SignUp.tsx          # إنشاء حساب
│   ├── MyProfile.tsx       # الملف الشخصي
│   ├── TextAnalysis.tsx    # تحليل AI
│   ├── SupervisorFullProfile.tsx
│   └── ...
├── frontend/
│   └── lib/
│       ├── api.ts          # API calls
│       └── auth-context.tsx # Authentication
├── supabase/
│   └── functions/
│       └── server/
│           ├── index.tsx   # Edge Function
│           ├── mongodb.tsx # اتصال MongoDB
│           └── kv_store.tsx
├── utils/
│   └── supabase/
│       └── info.tsx        # معلومات المشروع
└── styles/
    └── globals.css         # التصميم العام
```

---

## 🛠️ التقنيات المستخدمة

### Frontend
- **React 18** - مكتبة واجهة المستخدم
- **TypeScript** - لغة البرمجة
- **Tailwind CSS 4.0** - التصميم
- **Motion (Framer Motion)** - الحركات والانتقالات
- **Shadcn/UI** - مكونات جاهزة
- **Lucide React** - الأيقونات

### Backend
- **Supabase Edge Functions** - خادم بدون سيرفر
- **Hono** - إطار عمل API
- **MongoDB Atlas** - قاعدة البيانات
- **Deno** - بيئة التشغيل

### AI & Analysis
- **Gemini AI** - التحليل الذكي والـ Embeddings
- **Qdrant** - Vector Database للبحث الذكي
- **RAG** - Retrieval-Augmented Generation

---

## 📚 دلائل مفصلة

| الملف | الوصف | الوقت المتوقع |
|-------|-------|---------------|
| [START_HERE.md](START_HERE.md) | ابدأ من هنا - دليل سريع | 5 دقائق |
| [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) | دليل الإعداد الكامل | 15-20 دقيقة |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | استكشاف الأخطاء | عند الحاجة |
| [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) | قائمة المفاتيح المطلوبة | 5 دقائق |
| [DOCUMENTATION_COMPLETE.md](DOCUMENTATION_COMPLETE.md) | التوثيق الكامل | للمطورين |

---

## 🚀 السكريبتات المتاحة

### Windows PowerShell
```powershell
.\QUICK_START.ps1        # تشغيل سريع شامل
.\ADD_SECRETS.ps1         # إضافة المفاتيح
.\ADD_TEST_USER.ps1       # إضافة مستخدمين تجريبيين
.\DEPLOY_SCRIPT.ps1       # نشر Backend
```

### macOS/Linux
```bash
bash QUICK_START.sh       # تشغيل سريع شامل
bash ADD_SECRETS.sh       # إضافة المفاتيح
bash ADD_TEST_USER.sh     # إضافة مستخدمين تجريبيين
bash DEPLOY_SCRIPT.sh     # نشر Backend
```

---

## 🔑 المتطلبات

### الحسابات
- ✅ [Supabase](https://supabase.com) - مجاني
- ✅ [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - مجاني (M0)
- ✅ [Google AI Studio](https://aistudio.google.com) - مجاني
- ✅ [Qdrant Cloud](https://cloud.qdrant.io) - مجاني (1GB) - اختياري

### البرامج
- ✅ Node.js 18+
- ✅ npm أو yarn
- ✅ Supabase CLI

---

## 🎓 استخدام النظام

### 1️⃣ إنشاء حساب

**للطلاب:**
- البريد: يجب أن ينتهي بـ `@stu.bu.edu.sa`
- مثال: `443200001@stu.bu.edu.sa`

**للمشرفين:**
- البريد: يجب أن ينتهي بـ `@bu.edu.sa` (بدون أرقام في البداية)
- مثال: `ahmed.ali@bu.edu.sa`

### 2️⃣ إكمال الملف الشخصي

بعد التسجيل:
- اختر التخصص
- أضف المهارات والتقنيات (للطلاب)
- أضف البحوث والاهتمامات (للمشرفين)

### 3️⃣ تحليل فكرة المشروع

1. من Smart Hub → **AI Text Analysis**
2. أدخل وصف الفكرة (30+ كلمة)
3. انقر **Analyze**
4. استعرض النتائج:
   - عنوان مقترح
   - تحليل SWOT
   - المهارات المطلوبة
   - خطة التنفيذ
   - المشرفين المقترحين
   - المشاريع المشابهة

---

## 🐛 المشاكل الشائعة

| المشكلة | السبب | الحل السريع |
|---------|-------|-------------|
| **Deployment Error 403** ⭐ | محاولة النشر من Figma Make | استخدم Terminal الحقيقي على جهازك - [الدليل](حل_مشكلة_النشر_403.md) |
| Incorrect email or password | Backend غير منشور | `supabase functions deploy make-server` + `.\ADD_TEST_USER.ps1` |
| Failed to generate embedding | مفتاح Gemini خاطئ/منتهي | `supabase secrets set GEMINI_API_KEY="..."` + إعادة النشر |
| Failed to fetch | Backend غير متاح | `supabase functions list` للتحقق |
| MongoDB connection failed | IP غير مسموح | أضف `0.0.0.0/0` في MongoDB Network Access |
| Invalid email format | صيغة البريد خاطئة | طالب: `رقم@stu.bu.edu.sa` / مشرف: `اسم@bu.edu.sa` |

### 📖 دلائل مفصلة:
- ⭐ [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md) - **خطأ 403 عند النشر**
- [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md)
- [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md)
- [حلول_سريعة.md](حلول_سريعة.md) - حلول سريعة لجميع المشاكل
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - دليل شامل

---

## 📊 قواعد البيانات

### MongoDB Collections

#### **users**
```json
{
  "name": "Ahmed Student",
  "email": "ahmed@stu.bu.edu.sa",
  "role": "student",
  "hasProfile": true,
  "specialization": "Information Technology",
  "skills": ["Python", "React"],
  "groupMembers": [...]
}
```

#### **Graduation Projects BU**
```json
{
  "project_title": "نظام إدارة المكتبات",
  "Description": "...",
  "Supervisor": "Dr. Ahmed",
  "year": "2024",
  "technologies": ["Java", "MySQL"]
}
```

#### **Supervisor**
```json
{
  "Name": "Dr. Ahmed Hassan",
  "Email": "ahmed@bu.edu.sa",
  "Department": "Information Technology",
  "Research": "[\"AI\", \"ML\"]",
  "publications": 45
}
```

---

## 🔐 الأمان

- ✅ **تسجيل دخول محصور** - بريد جامعي فقط
- ✅ **Validation متعددة الطبقات** - Frontend + Backend
- ✅ **حماية البيانات الحساسة** - المفاتيح في Environment Variables
- ✅ **Session Management** - باستخدام KV Store
- ✅ **CORS محمي** - فقط للنطاقات المسموحة

---

## 📈 الميزات القادمة

- [ ] نظام إشعارات Push
- [ ] تصدير التحليل كـ PDF
- [ ] دردشة مباشرة مع المشرفين
- [ ] تتبع تقدم المشروع
- [ ] لوحة تحكم إدارية

---

## 👥 المساهمة

هذا المشروع مفتوح للتطوير! يمكنك:
1. Fork المشروع
2. إنشاء Feature Branch
3. Commit التغييرات
4. Push إلى Branch
5. فتح Pull Request

---

## 📝 الترخيص

تم تطوير هذا النظام لصالح **جامعة الباحة** 🇸🇦

---

## 🆘 الحصول على مساعدة

1. **راجع المستندات:**
   - [START_HERE.md](START_HERE.md)
   - [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

2. **تحقق من Logs:**
   ```bash
   supabase functions logs make-server
   ```

3. **تحقق من المفاتيح:**
   ```bash
   supabase secrets list
   ```

---

<div align="center">

**تم بناؤه بـ ❤️ لطلاب جامعة الباحة**

**آخر تحديث:** 18 أكتوبر 2025

[ابدأ الآن](START_HERE.md) • [التوثيق](DOCUMENTATION_COMPLETE.md) • [المشاكل الشائعة](TROUBLESHOOTING.md)

</div>