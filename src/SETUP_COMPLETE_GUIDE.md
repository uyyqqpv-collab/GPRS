# 🚀 دليل التشغيل الكامل - GPRS System مع AI Analysis

> **الهدف:** تشغيل الموقع بالكامل مع نظام التحليل الذكي  
> **الوقت المتوقع:** 15-20 دقيقة  
> **آخر تحديث:** 18 أكتوبر 2025

---

## ⚠️ مواجهة مشاكل؟

**إذا واجهت خطأ "Incorrect email or password" أو أي خطأ آخر:**
👉 **راجع دليل استكشاف الأخطاء:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 📋 المتطلبات الأساسية

قبل البدء، تأكد من حصولك على:

### ✅ 1. الحسابات المطلوبة:
- [ ] حساب Supabase ([supabase.com](https://supabase.com))
- [ ] حساب MongoDB Atlas ([mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas))
- [ ] حساب Google Cloud (للحصول على Gemini API)
- [ ] حساب Qdrant ([cloud.qdrant.io](https://cloud.qdrant.io))

### ✅ 2. البرامج المطلوبة:
- [ ] Node.js 18+ ([nodejs.org](https://nodejs.org))
- [ ] npm أو yarn
- [ ] Git (اختياري)
- [ ] محرر نصوص (VS Code موصى به)

---

## 🔑 الخطوة 1: الحصول على المفاتيح (API Keys)

### 1️⃣ **MongoDB URI**

#### أ. إنشاء قاعدة بيانات:
1. سجل دخول في [MongoDB Atlas](https://cloud.mongodb.com)
2. اضغط **"Build a Database"**
3. اختر **"M0 Free"** (مجاني)
4. اختر المنطقة الأقرب لك (AWS - Bahrain أو UAE)
5. اضغط **"Create"**

#### ب. إنشاء مستخدم:
1. اذهب إلى **Database Access**
2. اضغط **"Add New Database User"**
3. اختر **"Password"** كـ Authentication Method
4. أدخل:
   - Username: `gprs_admin`
   - Password: (اختر كلمة مرور قوية واحفظها)
5. **Built-in Role:** اختر `Atlas admin`
6. اضغط **"Add User"**

#### ج. السماح بالوصول:
1. اذهب إلى **Network Access**
2. اضغط **"Add IP Address"**
3. اضغط **"Allow Access from Anywhere"**
4. سيضيف `0.0.0.0/0`
5. اضغط **"Confirm"**

#### د. الحصول على Connection String:
1. اذهب إلى **Database**
2. اضغط **"Connect"** على الـ Cluster الخاص بك
3. اختر **"Drivers"**
4. اختر **"Node.js"** كـ Driver
5. انسخ Connection String:
   ```
   mongodb+srv://gprs_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **استبدل `<password>` بكلمة المرور الفعلية**
7. **أضف اسم قاعدة البيانات:**
   ```
   mongodb+srv://gprs_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/GPRS?retryWrites=true&w=majority
   ```

#### هـ. إنشاء Collections:
1. في Dashboard، اضغط **"Browse Collections"**
2. اضغط **"Create Database"**
3. Database name: `GPRS`
4. Collection name: `users`
5. اضغط **"Create"**
6. أنشئ Collection ثاني باسم `Graduation Projects BU`
7. أنشئ Collection ثالث باسم `Supervisor`

---

### 2️⃣ **Gemini API Key**

#### أ. إنشاء مشروع في Google Cloud:
1. اذهب إلى [Google AI Studio](https://aistudio.google.com/app/apikey)
2. سجل دخول بحساب Google
3. اضغط **"Get API Key"**
4. اضغط **"Create API key in new project"**
5. سينشئ لك مفتاح API جديد

#### ب. نسخ المفتاح:
```
AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### ج. تفعيل الـ API:
1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com)
2. اختر المشروع الذي أنشأته
3. اذهب إلى **"APIs & Services"** → **"Library"**
4. ابحث عن **"Generative Language API"**
5. اضغط **"Enable"**

---

### 3️⃣ **Qdrant API Key & URL**

#### أ. إنشاء Cluster:
1. سجل دخول في [Qdrant Cloud](https://cloud.qdrant.io)
2. اضغط **"Create Cluster"**
3. اختر:
   - Name: `gprs-vectors`
   - Region: الأقرب لك
   - Plan: **Free** (1GB)
4. اضغط **"Create"**

#### ب. الحصول على API Key:
1. بعد إنشاء الـ Cluster، اذهب إلى **"API Keys"**
2. اضغط **"Create API Key"**
3. انسخ المفتاح:
   ```
   qdrant_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

#### ج. الحصول على Cluster URL:
1. في صفحة الـ Cluster، انسخ الـ URL:
   ```
   https://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.us-east.aws.cloud.qdrant.io:6333
   ```

#### د. إنشاء Collections:
افتح **Qdrant Console** وأنشئ collection:

**Collection 1: projects2**
```json
{
  "vectors": {
    "size": 768,
    "distance": "Cosine"
  }
}
```

**Collection 2: supervisors2**
```json
{
  "vectors": {
    "size": 768,
    "distance": "Cosine"
  }
}
```

> **ملاحظة:** سنحتاج لاحقاً رفع بيانات المشاريع والمشرفين إلى Qdrant.  
> يمكنك تخطي هذا الآن، النظام سيعمل بدونها لكن بنتائج محدودة.

---

### 4️⃣ **Supabase Project**

#### أ. إنشاء مشروع:
1. سجل دخول في [Supabase](https://supabase.com/dashboard)
2. اضغط **"New Project"**
3. اختر Organization أو أنشئ واحد جديد
4. املأ البيانات:
   - Name: `GPRS-System`
   - Database Password: (اختر كلمة مرور قوية واحفظها)
   - Region: الأقرب لك
5. ا��غط **"Create new project"**
6. انتظر 2-3 دقائق حتى يكتمل الإعداد

#### ب. الحصول على Project Details:
1. من Dashboard، اذهب إلى **Settings** → **General**
2. انسخ:
   - **Project ID** (Reference ID)
   - **Project URL**
3. اذهب إلى **Settings** → **API**
4. انسخ:
   - **Project URL** (مثل `https://xxxxx.supabase.co`)
   - **anon public key** (سلسلة طويلة تبدأ بـ `eyJ...`)
   - **service_role key** (سلسلة طويلة، **احتفظ بها سرية**)

---

## 📝 الخطوة 2: إضافة المفاتيح في الملفات المحلية

### 1️⃣ تحديث `/utils/supabase/info.tsx`

افتح الملف وعدّله:

```typescript
// Supabase project configuration
export const projectId = "YOUR_PROJECT_ID"; // من Settings → General → Reference ID
export const publicAnonKey = "YOUR_ANON_PUBLIC_KEY"; // من Settings → API → anon public
```

**مثال:**
```typescript
export const projectId = "abcdefghijklmnop";
export const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
```

---

## 🚀 الخطوة 3: نشر Backend على Supabase

### 1️⃣ تثبيت Supabase CLI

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

### 2️⃣ تسجيل الدخول

```bash
supabase login
```

سيفتح متصفح، سجل دخولك بحساب Supabase.

---

### 3️⃣ ربط المشروع

```bash
cd /path/to/your/gprs-project

supabase link --project-ref YOUR_PROJECT_ID
```

**مثال:**
```bash
supabase link --project-ref abcdefghijklmnop
```

---

### 4️⃣ إضافة المتغيرات البيئية (Secrets)

الآن سنضيف جميع المفاتيح في Supabase:

```bash
# MongoDB
supabase secrets set MONGODB_URI="mongodb+srv://gprs_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/GPRS?retryWrites=true&w=majority"

# Gemini AI
supabase secrets set GEMINI_API_KEY="AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Qdrant
supabase secrets set QDRANT_URL="https://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.us-east.aws.cloud.qdrant.io:6333"
supabase secrets set QDRANT_API_KEY="qdrant_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

**⚠️ مهم جداً:**
- استبدل القيم بالمفاتيح الفعلية التي حصلت عليها
- لا تترك مسافات حول علامة `=`
- استخدم علامات الاقتباس `"` حول القيم

---

### 5️⃣ التحقق من الـ Secrets

```bash
supabase secrets list
```

يجب أن ترى:
```
GEMINI_API_KEY
MONGODB_URI
QDRANT_API_KEY
QDRANT_URL
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_DB_URL
```

---

### 6️⃣ نشر Edge Function

```bash
supabase functions deploy make-server
```

✅ انتظر 10-30 ثانية.

---

### 7️⃣ التحقق من النشر

```bash
# عرض قائمة Functions
supabase functions list
```

يجب أن ترى:
```
┌──────────────┬────────────┬─────────────┬──────────────┐
│ NAME         │ VERSION    │ STATUS      │ CREATED AT   │
├──────────────┼────────────┼─────────────┼──────────────┤
│ make-server  │ 1          │ ACTIVE      │ 2025-10-18   │
└──────────────┴────────────┴─────────────┴──────────────┘
```

---

### 8️⃣ اختبار Backend

**Test 1: Health Check**
```bash
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-287cd10c/health
```

**النتيجة المتوقعة:**
```json
{"status":"ok"}
```

**Test 2: Get Projects**
```bash
curl https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-287cd10c/projects \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

---

## 💻 الخطوة 4: تشغيل Frontend

### 1️⃣ تثبيت المكتبات

```bash
cd /path/to/your/gprs-project
npm install
```

⏳ انتظر 1-2 دقيقة.

---

### 2️⃣ تشغيل السيرفر المحلي

```bash
npm run dev
```

✅ ستظهر رسالة:
```
  VITE v5.x.x  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.x:5173/
```

---

### 3️⃣ فتح المتصفح

افتح: **http://localhost:5173**

---

## 🧪 الخطوة 5: اختبار النظام الكامل

### ✅ Test 1: تسجيل حساب طالب

1. من الصفحة الرئيسية، اضغط **"Get Started"**
2. اضغط **"Sign Up"**
3. املأ البيانات:
   - Name: `Ahmed Student`
   - Email: `ahmed@stu.bu.edu.sa` (يجب أن ينتهي بـ @stu.bu.edu.sa)
   - Password: `Test@1234` (8+ أحرف، حرف كبير، رقم، رمز)
4. اضغط **"Sign Up"**
5. إذا نجح، ستذهب لصفحة Profile Setup

---

### ✅ Test 2: إكمال الملف الشخصي

1. في Profile Setup:
   - Student ID: `441000001`
   - Department: اختر `Information Technology`
   - GPA: `4.5`
   - Year: `2024`
   - Skills: `Python, Java, HTML`
   - Technologies: `React, Node.js, MongoDB`
2. اضغط **"Complete Profile"**
3. ستذهب إلى Smart Hub

---

### ✅ Test 3: تجربة AI Analysis

1. من Smart Hub، اضغط على بطاقة **"AI Text Analysis"**
2. أدخل فكرة مشروع (30+ كلمة)، مثلاً:

```
نظام ذكي للتنبؤ بمرض السكري باستخدام تقنيات الذكاء الاصطناعي 
والتعلم الآلي. يقوم النظام بجمع بيانات المرضى مثل العمر والوزن 
ومستوى السكر في الدم، ثم يستخدم خوارزميات متقدمة للتنبؤ باحتمالية 
الإصابة بالمرض. يهدف المشروع إلى مساعدة الأطباء في الكشف المبكر.
```

3. اضغط **"Analyze"**
4. انتظر 5-10 ثوانٍ
5. ✅ يجب أن ترى نتائج التحليل:
   - عنوان مقترح
   - ملخص الفكرة
   - SWOT Analysis
   - المهارات المطلوبة
   - مقارنة مع مهاراتك
   - خطة التنفيذ (5 خطوات)
   - التقنيات الموصى بها
   - المشرفين المقترحين
   - المشاريع المشابهة

---

### ✅ Test 4: تصفح المشرفين

1. ارجع إلى Smart Hub
2. اضغط **"Browse Supervisor Profiles"**
3. ✅ يجب أن ترى قائمة المشرفين من MongoDB

---

### ✅ Test 5: تصفح الأرشيف

1. ارجع إلى Smart Hub
2. اضغط **"Browse Archive"**
3. ✅ يجب أن ترى قائمة المشاريع السابقة

---

## 🐛 استكشاف الأخطاء

### ❌ مشكلة: AI Analysis لا يعمل

**الأعراض:**
- رسالة خطأ عند الضغط على Analyze
- أو: "Failed to fetch"

**الحلول:**

#### 1. تحقق من Logs:
```bash
supabase functions logs make-server --tail
```

#### 2. تحقق من المفاتيح:
```bash
supabase secrets list
```

تأكد من وجود:
- `GEMINI_API_KEY`
- `MONGODB_URI`
- `QDRANT_URL`
- `QDRANT_API_KEY`

#### 3. إعادة نشر Function:
```bash
supabase functions deploy make-server
```

#### 4. تحقق من Gemini API:
افتح متصفح واذهب إلى:
```
https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=YOUR_GEMINI_KEY
```

يجب أن ترى رسالة JSON (ليس 403 Forbidden).

---

### ❌ مشكلة: MongoDB Connection Failed

**الحل:**

1. تحقق من MongoDB Atlas → Network Access
2. تأكد من إضافة `0.0.0.0/0`
3. تحقق من صحة MONGODB_URI:
   ```bash
   # اطبع القيمة (بدون كشف كامل)
   echo $MONGODB_URI
   ```

---

### ❌ مشكلة: No supervisors found

**السبب:** قاعدة البيانات فارغة

**الحل:**

أضف مشرف تجريبي في MongoDB:

1. اذهب إلى MongoDB Atlas → Collections → `Supervisor`
2. اضغط **"Insert Document"**
3. الصق:

```json
{
  "Name": "Dr. Ahmed Hassan",
  "Email": "ahmed@bu.edu.sa",
  "Author_ID": "RHTOwC4AAAAJ",
  "Department": "Information Technology",
  "Research": "[\"Artificial Intelligence\", \"Machine Learning\", \"Deep Learning\"]",
  "publications": 45,
  "activeProjects": 3,
  "completedProjects": 28,
  "officeLocation": "Building A, Room 201",
  "availability": "Available"
}
```

4. اضغط **"Insert"**

---

### ❌ مشكلة: Frontend لا يتصل بـ Backend

**الحل:**

تحقق من `/utils/supabase/info.tsx`:

```typescript
export const projectId = "YOUR_ACTUAL_PROJECT_ID"; // ✅ صحيح
export const publicAnonKey = "eyJ..."; // ✅ صحيح
```

تأكد من عدم ترك القيم الافتراضية.

---

## 📊 ملء قاعدة البيانات (اختياري لكن موصى به)

### 1️⃣ إضافة مشاريع تجريبية

��ي MongoDB → `Graduation Projects BU`:

```json
{
  "projrct_title": "نظام إدارة المكتبات الذكي",
  "project_title": "نظام إدارة المكتبات الذكي",
  "Description": "نظام متكامل لإدارة المكتبات الجامعية باستخدام تقنيات الباركود والبحث المتقدم",
  "abstract": "يهدف هذا المشروع إلى تطوير نظام ذكي لإدارة المكتبات يتضمن...",
  "year": "2024",
  "Supervisor": "Dr. Ahmed Hassan",
  "supervisors": ["Dr. Ahmed Hassan"],
  "students": ["Ahmed Ali", "Sara Mohammed"],
  "category": "Information Systems",
  "department": "Information Technology",
  "technologies": ["Java", "MySQL", "JavaFX"]
}
```

أضف 5-10 مشاريع متنوعة.

---

### 2️⃣ إضافة مستخدمين تجريبيين

في MongoDB → `users`:

**طالب:**
```json
{
  "name": "Ahmed Student",
  "email": "ahmed@stu.bu.edu.sa",
  "password": "Test@1234",
  "role": "student",
  "hasProfile": true,
  "studentId": "441000001",
  "department": "Information Technology",
  "gpa": 4.5,
  "year": "2024",
  "skills": ["Python", "Java", "HTML", "CSS"],
  "technologies": ["React", "Node.js", "MongoDB"],
  "interests": ["AI", "Web Development"],
  "createdAt": "2025-10-18T10:00:00.000Z"
}
```

**مشرف:**
```json
{
  "name": "Dr. Ahmed Hassan",
  "email": "ahmed@bu.edu.sa",
  "password": "Prof@1234",
  "role": "supervisor",
  "hasProfile": true,
  "department": "Information Technology",
  "office": "Building A, Room 201",
  "researchInterests": ["Artificial Intelligence", "Machine Learning"],
  "publications": 45,
  "activeProjects": 3,
  "completedProjects": 28,
  "createdAt": "2025-10-18T10:00:00.000Z"
}
```

---

## 🎯 الخلاصة - Checklist نهائي

### ✅ تحقق من:

- [ ] MongoDB Atlas متصل وفيه 3 collections
- [ ] Gemini API Key صحيح ومفعّل
- [ ] Qdrant Cluster نشط (اختياري للتحليل المتقدم)
- [ ] Supabase Project جاهز
- [ ] المتغيرات البيئية مضافة في Supabase Secrets
- [ ] Edge Function منشور بنجاح
- [ ] `/utils/supabase/info.tsx` محدّث بالقيم الصحيحة
- [ ] `npm install` تم بنجاح
- [ ] `npm run dev` يعمل بدون أخطاء
- [ ] يمكن تسجيل حساب جديد
- [ ] يمكن إكمال الملف الشخصي
- [ ] AI Analysis يعمل ويعطي نتائج
- [ ] تصفح المشرفين يعمل
- [ ] تصفح الأرشيف يعمل

---

## 🎉 مبروك!

إذا اكتملت جميع الخطوات، فأنت الآن تمتلك:

✅ **نظام GPRS كامل وعامل**  
✅ **تحليل ذكي بالـ AI**  
✅ **قاعدة بيانات متصلة**  
✅ **Backend منشور على السحابة**  
✅ **Frontend يعمل محلياً**  

---

## 📞 المساعدة

إذا واجهت أي مشكلة:

1. **راجع قسم "استكشاف الأخطاء"** أعلاه
2. **شاهد Logs:**
   ```bash
   supabase functions logs make-server --tail
   ```
3. **افحص Console في المتصفح** (F12)
4. **تحقق من المتغيرات البيئية:**
   ```bash
   supabase secrets list
   ```

---

## 🚀 الخطوات التالية

بعد تشغيل النظام، يمكنك:

1. **ملء قاعدة البيانات** بمشاريع ومشرفين حقيقيين
2. **رفع بيانات إلى Qdrant** لتحسين نتائج البحث
3. **نشر Frontend على Vercel أو Netlify**
4. **تخصيص التصميم** حسب رغبتك
5. **إضافة ميزات جديدة**

---

**تم إعداد هذا الدليل بـ ❤️ لجامعة الباحة 🇸🇦**

**آخ�� تحديث:** 18 أكتوبر 2025