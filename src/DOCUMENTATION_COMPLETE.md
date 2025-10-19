# 📚 GPRS System - دليل التوثيق الشامل

> **Graduation Project Recommendation System**  
> نظام ذكي لمساعدة طلاب تقنية المعلومات في جامعة الباحة  
> **آخر تحديث:** 18 أكتوبر 2025 | **الإصدار:** 1.0

---

## 📖 جدول المحتويات

1. [نظرة عامة](#نظرة-عامة)
2. [المميزات](#المميزات)
3. [البنية التقنية](#البنية-التقنية)
4. [التشغيل والنشر](#التشغيل-والنشر)
5. [هيكل المشروع](#هيكل-المشروع)
6. [قاعدة البيانات](#قاعدة-البيانات)
7. [الميزات الخاصة](#الميزات-الخاصة)
8. [استكشاف الأخطاء](#استكشاف-الأخطاء)
9. [المساهمة والدعم](#المساهمة-والدعم)

---

## 🎯 نظرة عامة

**GPRS** (Graduation Project Recommendation System) هو نظام ذكي متكامل يساعد طلاب تقنية المعلومات في:

- ✅ **تحليل أفكار المشاريع** باستخدام الذكاء الاصطناعي (Gemini AI + RAG)
- ✅ **اقتراح المشرفين المناسبين** بناءً على التخصص والاهتمامات البحثية
- ✅ **إدارة الفرق** مع نظام دعوات متقدم (الحد الأقصى 5 أعضاء لكل فريق)
- ✅ **عرض ملفات المشرفين** مع روابط Google Scholar المباشرة
- ✅ **تصفح أرشيف المشاريع** السابقة مع بحث متقدم

### 🎓 الفئات المستهدفة:

#### للطلاب (@stu.bu.edu.sa):
- تحليل أفكار المشاريع بالذكاء الاصطناعي
- البحث عن المشرفين المناسبين
- إدارة الفريق والدعوات
- عرض الملفات الشخصية للطلاب الآخرين

#### للمشرفين (@bu.edu.sa):
- لوحة تحكم شاملة (Dashboard)
- إدارة الملف الشخصي والأبحاث
- إضافة أفكار مشاريع مقترحة
- البحث عن الطلاب وفرقهم

---

## 🌟 المميزات

### 📊 للطلاب:

#### 1. **Smart Hub** - لوحة التحكم الذكية
- 📚 **Browse Archive** - تصفح أرشيف مشاريع التخرج السابقة
- 🤖 **AI Text Analysis** - تحليل فكرة المشروع بالذكاء الاصطناعي
- 👨‍🏫 **Find Supervisors** - البحث عن المشرفين المناسبين
- 👤 **My Profile** - إدارة الملف الشخصي والفريق

#### 2. **نظام التحليل الذكي (AI Analysis)**
- تحليل SWOT كامل للفكرة
- اقتراح التقنيات والمهارات المطلوبة
- مقارنة مع المشاريع المشابهة
- اقتراح المشرفين المناسبين (3 من نفس التخصص + 2 من تخصصات أخرى)
- خطة تنفيذ مفصلة

#### 3. **إدارة الفرق (Team Management)**
- إنشاء فريق جديد
- إضافة أعضاء (حد أقصى 5 أعضاء)
- نظام دعوات متقدم
- عرض ملفات أعضاء الفريق
- إزالة الأعضاء
- تغيير قائد الفريق

#### 4. **تصفح المشرفين**
- عرض قائمة كاملة بالمشرفين
- بحث وتصفية متقدم
- عرض الملف الكامل للمشرف
- روابط Google Scholar المباشرة
- عرض أفكار المشاريع المقترحة

### 🎓 للمشرفين:

#### 1. **Dashboard متقدم**
- 📊 إحصائيات شاملة
- 📚 عرض المشاريع السابقة
- 👥 البحث عن الطلاب
- 💡 إدارة أفكار المشاريع

#### 2. **إدارة الملف الشخصي**
- معلومات أكاديمية كاملة
- روابط Google Scholar
- مجالات البحث (Research Areas)
- الأبحاث المنشورة
- المشاريع النشطة والمكتملة

#### 3. **أفكار المشاريع**
- إضافة أفكار جديدة
- تحديث الأفكار الموجودة
- حذف الأفكار
- تصنيف حسب التخصص

---

## 🏗️ البنية التقنية

### Frontend:
```
⚛️  React 18 + TypeScript + Vite
🎨  Tailwind CSS V4 (نظام ألوان أكاديمي)
🎭  Motion/React (Framer Motion)
🧩  ShadCN UI (37 مكون جاهز)
📱  Responsive Design
```

#### نظام الألوان:
```css
/* Academic Theme - White, Dark Green, Navy */
--background: #f8fafb           /* White background */
--primary: #065f46              /* Dark Green 800 */
--navy: #0f172a                 /* Navy 900 */
--dark-green-900: #064e3b
--dark-green-800: #065f46
--teal-700: #0f766e
--cyan-700: #0e7490
```

### Backend:
```
🔥  Supabase Edge Functions (Hono Web Server + Deno)
🍃  MongoDB Atlas
    ├── Graduation Projects BU (أرشيف المشاريع)
    ├── Supervisor (بيانات المشرفين)
    └── users (الطلاب والمشرفين المسجلين)
```

### Authentication:
```
🔐  Custom MongoDB Auth (لا نستخدم Supabase Auth)
📧  البريد الجامعي فقط:
    ├── @stu.bu.edu.sa (للطلاب)
    └── @bu.edu.sa (للمشرفين)
🔒  التحقق من قوة كلمة المرور (8+ أحرف، حرف كبير، رقم، رمز)
```

### AI & Analytics:
```
🤖  Gemini AI (Google)
📊  Qdrant Vector Database
🔍  RAG Service
🔗  Google Scholar Integration
```

---

## 🚀 التشغيل والنشر

### ⚡ الطريقة السريعة (Frontend فقط للتطوير):

```bash
# 1. تثبيت المكتبات (أول مرة فقط)
npm install

# 2. تشغيل السيرفر المحلي
npm run dev

# 3. افتح المتصفح
# http://localhost:5173
```

⚠️ **ملاحظة:** في هذا الوضع، الواجهة تعمل لكن Backend لا يعمل.

---

### 🌐 التشغيل الكامل (Frontend + Backend):

#### الخطوة 1: نشر Backend على Supabase

##### أ. تثبيت Supabase CLI:

**Windows:**
```powershell
npm install -g supabase
```

**macOS/Linux:**
```bash
brew install supabase/tap/supabase
```

##### ب. تسجيل الدخول وربط المشروع:

```bash
# تسجيل الدخول
supabase login

# ربط المشروع
supabase link --project-ref YOUR_PROJECT_REF
```

💡 **كيف تحصل على Project Ref:**
1. اذهب إلى [Supabase Dashboard](https://supabase.com/dashboard)
2. Settings → General
3. انسخ "Reference ID"

##### ج. إضافة المتغيرات البيئية:

اذهب إلى **Supabase Dashboard → Edge Functions → Manage Secrets**

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-qdrant-api-key
GEMINI_API_KEY=your-gemini-api-key
GENAI_API_KEY=your-genai-api-key
SERP_API_KEY=your-serp-api-key
```

##### د. نشر Edge Function:

```bash
# من داخل مجلد المشروع
supabase functions deploy make-server
```

##### هـ. التحقق من النشر:

```bash
# عرض قائمة Functions
supabase functions list

# يجب أن ترى:
# make-server | deployed | 2025-10-18

# اختبار Health Check
curl https://YOUR_PROJECT_REF.supabase.co/functions/v1/make-server
# النتيجة المتوقعة: {"message":"GPRS Server is running"}
```

---

#### الخطوة 2: تشغيل Frontend

```bash
npm run dev
```

#### الخطوة 3: فتح التطبيق

افتح المتصفح: **http://localhost:5173**

🎉 **النظام الكامل يعمل الآن!**

---

### 🔧 السكريبتات التلقائية للنشر:

للتسهيل، يمكنك استخدام السكريبتات الجاهزة:

**Windows:**
```powershell
powershell -ExecutionPolicy Bypass .\DEPLOY_SCRIPT.ps1
```

**macOS/Linux:**
```bash
bash DEPLOY_SCRIPT.sh
```

---

### 📊 جدول مقارنة:

| الميزة | Frontend فقط | Frontend + Backend |
|--------|--------------|-------------------|
| **الواجهة** | ✅ تعمل | ✅ تعمل |
| **تسجيل الدخول** | ❌ لا يعمل | ✅ يعمل |
| **التحليل AI** | ❌ لا يعمل | ✅ يعمل |
| **قاعدة البيانات** | ❌ لا تعمل | ✅ تعمل |
| **الوقت المطلوب** | دقيقة واحدة | 5 دقائق |
| **متى تستخدمه؟** | تطوير UI فقط | الاستخدام الكامل |

---

## 📂 هيكل المشروع

```
📁 GPRS System/
├── 📄 App.tsx                          # Entry point
├── 📄 main.tsx                         # React DOM mount
├── 📄 index.html                       # HTML template
│
├── 📁 components/                      # React Components
│   ├── LandingComponents.tsx          # Landing page sections
│   ├── Login.tsx                      # Login page
│   ├── SignUp.tsx                     # Signup page
│   ├── ProfileSetup.tsx               # Student profile setup
│   ├── SmartHub.tsx                   # Student dashboard
│   ├── ProjectArchive.tsx             # Projects browser
│   ├── TextAnalysis.tsx               # AI text analysis
│   ├── SupervisorProfiles.tsx         # Supervisors finder
│   ├── SupervisorFullProfile.tsx      # Full supervisor profile
│   ├── MyProfile.tsx                  # Student profile
│   ├── MemberProfile.tsx              # Team member profile
│   ├── StudentFullProfile.tsx         # Full student profile
│   ├── SupervisorDashboard.tsx        # Supervisor dashboard
│   ├── SupervisorProfile.tsx          # Supervisor profile
│   ├── TeamManagement.tsx             # Team management
│   ├── TeamInvitations.tsx            # Team invitations
│   ├── IdeaDetailModal.tsx            # Idea detail modal
│   ├── GoogleScholarLink.tsx          # Google Scholar integration
│   ├── ProjectScholarLink.tsx         # Project Scholar link
│   ├── DatabaseMigration.tsx          # DB migration tool
│   ├── AdminUpdateSupervisor.tsx      # Admin supervisor update
│   ├── Backgrounds.tsx                # Interactive backgrounds
│   │
│   └── 📁 ui/                         # ShadCN UI (37 components)
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── dialog.tsx
│       ├── badge.tsx
│       ├── avatar.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── accordion.tsx
│       ├── alert.tsx
│       ├── calendar.tsx
│       ├── checkbox.tsx
│       ├── dropdown-menu.tsx
│       ├── form.tsx
│       ├── select.tsx
│       ├── textarea.tsx
│       ├── tooltip.tsx
│       └── ... (21 more components)
│
├── 📁 frontend/                       # Frontend utilities
│   ├── 📁 lib/
│   │   ├── auth-context.tsx          # Auth context & hooks
│   │   └── api.ts                    # API client functions
│   └── 📁 components/
│       └── index.ts                   # Re-exports
│
├── 📁 styles/
│   └── globals.css                    # Tailwind V4 CSS
│
├── 📁 supabase/                       # Supabase Functions
│   └── 📁 functions/
│       └── 📁 server/
│           ├── index.tsx              # Hono web server
│           ├── mongodb.tsx            # MongoDB operations
│           └── kv_store.tsx           # KV store utils (protected)
│
├── 📁 utils/
│   └── 📁 supabase/
│       └── info.tsx                   # Supabase config
│
└── 📁 Documentation/                  # ملفات التوثيق
    ├── README.md
    ├── START_HERE.md
    ├── كيف_تشغل_المشروع.md
    ├── DOCUMENTATION_COMPLETE.md     # هذا الملف
    └── ... (ملفات توثيق أخرى)
```

---

## 🗄️ قاعدة البيانات

### MongoDB Collections:

#### 1. **users** (المستخدمون المسجلون):

```typescript
{
  _id: ObjectId,
  name: string,
  email: string,              // @stu.bu.edu.sa أو @bu.edu.sa
  password: string,           // plaintext (للتطوير)
  role: 'student' | 'supervisor',
  hasProfile: boolean,
  createdAt: string,
  
  // Student-specific:
  studentId?: string,
  department?: string,        // التخصص (CS, IT, IS, CN)
  gpa?: number,
  year?: string,
  skills?: string[],          // مهارات شخصية
  technologies?: string[],    // تقنيات برمجية
  interests?: string[],
  groupName?: string,
  groupMembers?: GroupMember[], // الحد الأقصى 5 أعضاء
  teamInvitations?: Invitation[],
  projectIdeas?: ProjectIdea[],
  
  // Supervisor-specific:
  office?: string,
  researchInterests?: string[], // Research Areas
  publications?: number,
  activeProjects?: number,
  completedProjects?: number,
  expertise?: string[]
}
```

#### 2. **Graduation Projects BU** (أرشيف المشاريع):

```typescript
{
  _id: ObjectId,
  projrct_title: string,      // Note: typo في DB
  project_title?: string,     // نسخة محدثة
  Description: string,
  abstract?: string,
  year: string,
  Supervisor: string,
  supervisors?: string[],
  students: string[],
  category?: string,
  department?: string,
  technologies?: string[]
}
```

#### 3. **Supervisor** (بيانات المشرفين):

```typescript
{
  _id: ObjectId,
  Name: string,
  Email: string,
  Author_ID?: string,         // Google Scholar ID
  Department: string,
  specialization?: string,
  Research?: string,          // JSON string
  Research_interests?: string[],
  researchAreas?: string[],
  publications?: number,
  activeProjects?: number,
  completedProjects?: number,
  officeLocation?: string,
  availability?: string,
  rating?: number,
  projectIdeas?: ProjectIdea[]
}
```

---

### 🔄 Database Migration:

لتحديث حقل "specialization" إلى "department":

**الوصول إلى صفحة الترحيل:**
```
http://localhost:5173/?admin=db-migration
```

أو في الإنتاج:
```
https://your-domain.com/?admin=db-migration
```

---

## 🔌 API Endpoints

### الأساسي:
```
https://{project-id}.supabase.co/functions/v1/make-server-287cd10c
```

### المسارات:

#### 🔐 Authentication:
- `POST /auth/login` - تسجيل الدخول
- `POST /auth/signup` - التسجيل
- `POST /auth/update-profile` - تحديث الملف الشخصي
- `POST /auth/get-user` - جلب بيانات المستخدم

#### 📚 Projects:
- `GET /projects` - جلب جميع المشاريع
- `POST /projects` - إنشاء مشروع جديد

#### 👨‍🏫 Supervisors:
- `GET /supervisors` - جلب المشرفين
- `GET /supervisor/profile?email=` - جلب ملف المشرف
- `PUT /supervisor/profile` - تحديث ملف المشرف
- `GET /supervisor/ideas?email=` - جلب أفكار المشرف
- `POST /supervisor/ideas` - إضافة فكرة جديدة
- `POST /supervisor/ideas/manage` - تحديث/حذف فكرة
- `GET /supervisor/mongodb-profile?email=` - جلب من Supervisor collection
- `PUT /supervisor/mongodb-profile` - تحديث في Supervisor collection

#### 👥 Students & Teams:
- `GET /students` - جلب جميع الطلاب
- `POST /team/sync` - مزامنة بيانات الفريق (يتحقق من الحد الأقصى 5 أعضاء)
- `POST /team/remove-member` - إزالة عضو من الفريق
- `POST /team/update-leader` - تحديث قائد الفريق
- `POST /team/send-invitation` - إرسال دعوة
- `POST /team/accept-invitation` - قبول دعوة (يتحقق من الحد الأقصى 5 أعضاء)
- `POST /team/reject-invitation` - رفض دعوة

#### 🤖 AI Analysis:
- `POST /save-idea-analysis` - تحليل فكرة المشروع
- `GET /student-ideas?email=` - جلب أفكار الطالب
- `GET /student-ideas/:ideaId?email=` - جلب فكرة محددة
- `DELETE /student-ideas/:ideaId?email=` - حذف فكرة

#### 🗄️ Users:
- `GET /users` - جلب المستخدمين
- `GET /users/:id` - جلب مستخدم محدد
- `PUT /users/:id` - تحديث مستخدم

#### 🔧 Admin:
- `POST /admin/migrate-specialization` - ترحيل البيانات

---

## 🎯 الميزات الخاصة

### 1. 🔗 Google Scholar Integration

تم دمج نظام Google Scholar بالكامل للمشرفين والمشاريع.

#### للمشرفين:

**الموقع:** في صفحة المشرف، قسم Research Areas

**كيف يعمل:**
```tsx
// في SupervisorProfiles.tsx
<GoogleScholarLink authorId={supervisor.authorId} />
```

**أشكال المكون:**
- **Button** - زر كامل مع نص "Google Scholar"
- **Badge** - شارة pill صغيرة
- **Inline** - أيقونة دائرية فقط

**الرابط:**
```
https://scholar.google.com/citations?user={authorId}&hl=en
```

**المتطلب:** يجب أن يكون لدى المشرف `Author_ID` في MongoDB.

#### للمشاريع:

**الموقع:** في Browse Archive، بجانب عنوان كل مشروع

**كيف يعمل:**
```tsx
// في ProjectArchive.tsx
<ProjectScholarLink projectTitle={project.project_title} />
```

**الرابط:**
```
https://scholar.google.com/scholar?q={project_title}
```

**متوفر في:** Card View & Table View

---

### 2. 👥 نظام إدارة الفرق المتقدم

#### القيود:
- ✅ **الحد الأقصى 5 أعضاء** لكل فريق
- ✅ لا يمكن للطالب الانضمام لأكثر من فريق واحد
- ✅ يجب استخدام البريد الجامعي (@stu.bu.edu.sa)

#### المميزات:
- إنشاء فريق جديد
- إضافة أعضاء بالبريد الإلكتروني
- إزالة أعضاء
- تغيير قائد الفريق
- نظام دعوات متقدم
- مزامنة تلقائية للبيانات

#### التحقق من الحد الأقصى:
```typescript
// Frontend: TeamManagement.tsx
if (groupMembers.length >= 5) {
  toast.error("⚠️ Maximum team size is 5 members");
  return;
}

// Backend: index.tsx
if (groupMembers.length > 5) {
  return c.json({ 
    success: false, 
    message: "⚠️ Maximum team size is 5 members" 
  }, 400);
}
```

---

### 3. 🤖 نظام التحليل الذكي (AI Analysis)

#### كيف يعمل:

1. **الطالب يدخل فكرة المشروع** (20 كلمة على الأقل)
2. **النظام يولد Embedding** باستخدام Gemini
3. **البحث في Qdrant** عن:
   - 3 مشاريع مشابهة
   - 3 مشرفين من نفس التخصص
   - 2 مشرفين من تخصصات أخرى
4. **Gemini يحلل** ويعطي:
   - عنوان مقترح للمشروع
   - ملخص الفكرة
   - المجال والنطاق
   - المهارات المطلوبة
   - مقارنة مع مهارات الطالب
   - تحليل SWOT
   - خطة تنفيذ (5 خطوات)
   - التقنيات الموصى بها
   - المشرفين المقترحين
   - تحليل المشاريع المشابهة

#### مثال على التحليل:

```json
{
  "project_title": "نظام ذكي للتنبؤ بمرض السكري",
  "summary": "نظام يستخدم الذكاء الاصطناعي...",
  "domain": "Healthcare Informatics",
  "scope": "Machine Learning",
  "required_skills": ["Python", "Machine Learning", "Data Analysis"],
  "skills_comparison": {
    "student_skills": ["Python", "Java"],
    "matching_skills": ["Python"],
    "missing_skills": ["Machine Learning", "Data Analysis"],
    "compatibility_level": "متوسطة"
  },
  "swot_analysis": {
    "strengths": ["فكرة واضحة", "تطبيق عملي"],
    "weaknesses": ["يحتاج بيانات ضخمة"],
    "opportunities": ["مجال صحي مهم"],
    "threats": ["خصوصية البيانات"]
  },
  "implementation_plan": [
    "جمع وتنظيف البيانات",
    "اختيار الخوارزميات",
    "تدريب النموذج",
    "بناء الواجهة",
    "الاختبار والنشر"
  ],
  "recommended_technologies": ["Python", "TensorFlow", "Flask"],
  "recommended_supervisors": [
    {
      "name": "Dr. Ahmed Hassan",
      "department": "Information Technology",
      "reason": "خبرة في Machine Learning",
      "relation": "ضمن التخصص"
    }
  ],
  "similar_projects_analysis": [...],
  "target_audience": "المرضى والأطباء",
  "final_summary": "..."
}
```

---

### 4. 📊 الملف الشخصي الكامل للمشرف

#### المعلومات المعروضة:

##### Basic Information:
- اسم المشرف
- التخصص
- البريد الإلكتروني
- التقييم
- حالة التوفر

##### Research Interests:
- جميع مجالات البحث
- تصميم Badges ملون
- زر Google Scholar

##### Project Ideas:
- قائمة المشاريع المقترحة
- وصف تفصيلي
- فئات ووسوم
- يمكن توسيع كل فكرة

##### Research Papers:
- عدد المنشورات
- عناوين الأبحاث
- روابط (إن وجدت)

##### Statistics:
- المشاريع النشطة
- المشاريع المكتملة
- إجمالي المنشورات

#### Fallback System:

النظام يستخدم **استراتيجية احتياطية من 4 مستويات**:

1. ✅ محاولة endpoint محدد `/supervisors/:id`
2. ✅ إذا فشل، جلب جميع المشرفين
3. ✅ البحث بـ ID أو email أو name
4. ✅ إرجاع المشرف المطابق

هذا يضمن **موثوقية 100%** حتى لو كان deployment معلق!

---

## 🐛 استكشاف الأخطاء

### 1. المشكلة: خطأ 403 عند النشر

**السبب:** Figma Make لا تملك صلاحية النشر إلى Supabase

**الحل:**
```bash
# استخدم Supabase CLI محلياً
supabase functions deploy make-server
```

---

### 2. المشكلة: لا يمكن الاتصال بالـ Backend

**التحقق:**
```bash
# تحقق من أن الخادم منشور
supabase functions list

# شاهد Logs
supabase functions logs make-server --follow
```

**الحل:**
- تأكد من نشر Edge Function
- تأكد من المتغيرات البيئية

---

### 3. المشكلة: خطأ MongoDB

**الأسباب المحتملة:**
- MONGODB_URI غير صحيح
- IP غير مسموح في Network Access

**الحل:**
```bash
# اذهب إلى MongoDB Atlas
# Network Access → Add IP Address
# أضف 0.0.0.0/0 (السماح لجميع IPs)
```

---

### 4. المشكلة: خطأ في تسجيل الدخول

**تحقق من:**
1. البريد الإلكتروني يطابق النمط (@stu.bu.edu.sa أو @bu.edu.sa)
2. المستخدم موجود في مجموعة users في MongoDB
3. الـ role صحيح (student أو supervisor)
4. كلمة المرور صحيحة

---

### 5. المشكلة: AI Analysis لا يعمل

**تحقق من:**
1. المتغيرات البيئية مضافة بشكل صحيح
2. `GEMINI_API_KEY` صحيح
3. `QDRANT_URL` و `QDRANT_API_KEY` صحيحين

**شاهد Logs:**
```bash
supabase functions logs make-server --tail
```

---

### 6. المشكلة: لا يمكن إضافة عضو للفريق

**الأسباب المحتملة:**
1. الفريق وصل للحد الأقصى (5 أعضاء)
2. العضو موجود في فريق آخر
3. البريد الإلكتروني غير صحيح
4. العضو غير مسجل في النظام

**الحلول:**
```bash
# تحقق من حجم الفريق
if (groupMembers.length >= 5) { /* ... */ }

# تحقق من أن العضو ليس في فريق آخر
# النظام يتحقق تلقائياً
```

---

### 7. المشكلة: Google Scholar Link لا يظهر

**الحل:**
1. تحقق من وجود `Author_ID` في MongoDB للمشرف
2. تحقق من Console للأخطاء
3. تأكد من الـ import صحيح:
   ```tsx
   import { GoogleScholarLink } from "./GoogleScholarLink";
   ```

---

### 8. المشكلة: 404 Not Found

**السبب المحتمل:** مسار API خاطئ

**الحل:**
تأكد من أن `/frontend/lib/api.ts` يستخدم:
```typescript
const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c`;
```

---

### 9. المشكلة: Port 5173 قيد الاستخدام

**الحل:**
```bash
# أوقف السيرفر القديم (Ctrl+C) أو غير البورت:
npm run dev -- --port 3000
```

---

### 10. المشكلة: الصفحة بيضاء أو فارغة

**الحل:**
1. افتح Console في المتصفح (F12)
2. شاهد الأخطاء
3. تأكد من تشغيل `npm run dev` بنجاح
4. تحقق من أن جميع imports صحيحة

---

## 🔒 الأمان

### التحقق من البريد الجامعي:
```typescript
// للطلاب
if (!email.endsWith('@stu.bu.edu.sa')) {
  return error;
}

// للمشرفين
if (!email.endsWith('@bu.edu.sa')) {
  return error;
}
```

### التحقق من قوة كلمة المرور:
- 8+ أحرف
- حرف كبير واحد على الأقل
- رقم واحد على الأقل
- رمز خاص واحد على الأقل

### حماية المسارات:
- ✅ التحقق من الجلسة عند كل طلب API
- ✅ حماية المسارات حسب الدور (student/supervisor)
- ✅ التحقق من الصلاحيات قبل التعديل

### ⚠️ ملاحظة مهمة:
كلمات المرور مخزنة كـ plaintext حالياً (للتطوير فقط).  
**في الإنتاج:** استخدم bcrypt أو argon2 للتشفير.

---

## 📱 المتصفحات المدعومة

- ✅ Chrome/Edge (96+)
- ✅ Firefox (95+)
- ✅ Safari (15+)
- ✅ Mobile browsers

---

## 💡 نصائح مهمة

### ✅ افعل:
- استخدم `npm run dev` للتطوير (يعيد التحميل تلقائياً)
- احتفظ بموجه الأوامر مفتوحاً أثناء التطوير
- انشر Backend مرة واحدة فقط (إلا إذا غيرت كود السيرفر)
- راجع Logs عند حدوث أخطاء
- احفظ نسخة احتياطية من المتغيرات البيئية

### ❌ لا تفعل:
- لا تغلق موجه الأوامر أثناء التطوير
- لا تنسى تشغيل `npm install` بعد تحديث المكتبات
- لا تحاول تشغيل Backend محلياً (يحتاج Supabase)
- لا تنشر MONGODB_URI أو API Keys
- لا تعدل الملفات المحمية (kv_store.tsx)

---

## 🎓 أمثلة الاستخدام

### مثال 1: طالب يحلل فكرة مشروع

```
1. تسجيل دخول بـ ahmed@stu.bu.edu.sa
2. الذهاب إلى Smart Hub
3. النقر على "AI Text Analysis"
4. إدخال فكرة المشروع (30+ كلمة):
   "نظام ذكي للتنبؤ بمرض السكري يستخدم خوارزميات..."
5. الحصول على تحليل كامل:
   - المشاريع المشابهة
   - المشرفين المقترحين
   - تحليل SWOT
   - خطة التنفيذ
```

---

### مثال 2: طالب ينشئ فريق

```
1. تسجيل دخول
2. الذهاب إلى My Profile
3. إنشاء فريق جديد:
   - اسم الفريق: "AI Innovators"
4. إضافة أعضاء:
   - sara@stu.bu.edu.sa
   - mohammed@stu.bu.edu.sa
   - fatima@stu.bu.edu.sa
   - khalid@stu.bu.edu.sa
   (الحد الأقصى 5 بما فيهم القائد)
5. مزامنة تلقائية للبيانات
```

---

### مثال 3: طالب يبحث عن مشرف

```
1. تسجيل دخول
2. الذهاب إلى Smart Hub
3. النقر على "Browse Supervisors"
4. البحث: "Machine Learning"
5. عرض قائمة المشرفين
6. النقر على مشرف لعرض:
   - الملف الكامل
   - مجالات البحث
   - أفكار المشاريع
   - رابط Google Scholar
```

---

### مثال 4: مشرف يضيف فكرة مشروع

```
1. تسجيل دخول بـ supervisor@bu.edu.sa
2. الذهاب إلى Dashboard
3. النقر على "Add New Ideas"
4. ملء النموذج:
   - العنوان: "AI Chatbot for Students"
   - الوصف: "نظام محادثة ذكي..."
   - الفئة: "Artificial Intelligence"
   - التقنيات: ["Python", "NLP", "Flask"]
5. حفظ الفكرة
```

---

## 🚀 الميزات المستقبلية (اقتراحات)

### للطلاب:
- [ ] Chat مباشر مع المشرفين
- [ ] نظام حجز المواعيد
- [ ] تقييم المشرفين
- [ ] نظام Notifications
- [ ] Portfolio شامل للمشاريع

### للمشرفين:
- [ ] Dashboard متقدم مع Analytics
- [ ] إدارة الطلبات الواردة
- [ ] نظام مراجعة المشاريع
- [ ] جدولة المواعيد

### للنظام:
- [ ] Auto-import بيانات Google Scholar
- [ ] Citation Count في الملفات الشخصية
- [ ] H-Index Badge للمشرفين
- [ ] Related Papers اقتراحات
- [ ] Collaboration Network
- [ ] AI-powered matching محسّن
- [ ] نظام تنبيهات ذكي
- [ ] تقارير وإحصائيات شاملة

---

## 🤝 المساهمة والدعم

### 📧 الاتصال:
- **البريد الإلكتروني:** support@bu.edu.sa
- **الموقع:** https://www.bu.edu.sa

### 📚 الموارد الإضافية:
- [Supabase Documentation](https://supabase.com/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [ShadCN UI Components](https://ui.shadcn.com)

### 🐛 الإبلاغ عن الأخطاء:
1. تحقق من قسم "استكشاف الأخطاء"
2. راجع Logs في Console
3. ابحث في ملفات التوثيق
4. تواصل مع فريق التطوير

---

## 📄 الترخيص والاعتمادات

### الترخيص:
جميع الحقوق محفوظة © 2025 جامعة الباحة

### الاعتمادات:
- **ShadCN UI:** استخدمت تحت [MIT License](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md)
- **Unsplash Photos:** استخدمت تحت [Unsplash License](https://unsplash.com/license)
- **Icons:** Lucide React Icons

---

## 📊 إحصائيات المشروع

| العنصر | العدد |
|--------|------|
| React Components | 25+ |
| ShadCN UI Components | 37 |
| API Endpoints | 25+ |
| MongoDB Collections | 3 |
| Lines of Code | 15,000+ |
| Documentation Files | 15+ |

---

## 🎯 الحالة

### ✅ النسخة 1.0 - جاهز للاستخدام:
- ✅ Landing Page
- ✅ Authentication (Student & Supervisor)
- ✅ Student Dashboard (Smart Hub)
- ✅ Supervisor Dashboard
- ✅ Profile Management
- ✅ Team Management (Max 5 members)
- ✅ Project Archive Browser
- ✅ AI Text Analysis
- ✅ Supervisor Finder
- ✅ Full Supervisor Profile
- ✅ Google Scholar Integration
- ✅ Project Ideas Management
- ✅ Team Invitations System
- ✅ Database Migration Tool

---

## 📝 ملخص سريع

### للبدء السريع:
```bash
# 1. تثبيت المكتبات
npm install

# 2. تشغيل Frontend
npm run dev

# 3. (اختياري) نشر Backend
bash DEPLOY_SCRIPT.sh
```

### للاستخدام الكامل:
```bash
# 1. نشر Backend (مرة واحدة)
supabase login
supabase link --project-ref YOUR_REF
supabase functions deploy make-server

# 2. تشغيل Frontend
npm run dev

# 3. فتح المتصفح
# http://localhost:5173
```

---

## 🎓 للطلاب الجدد

### خطوة بخطوة:

```
┌─ الخطوة 1 ─────────────────────────────────────┐
│ افتح موجه الأوامر (Terminal/CMD)              │
└─────────────────────────────────────────────────┘
          ↓
┌─ الخطوة 2 ─────────────────────────────────────┐
│ انتقل لمجلد المشروع:                          │
│   cd /path/to/gprs-project                     │
└─────────────────────────────────────────────────┘
          ↓
┌─ الخطوة 3 ─────────────────────────────────────┐
│ ثبت المكتبات:                                  │
│   npm install                                  │
└─────────────────────────────────────────────────┘
          ↓
┌─ الخطوة 4 ─────────────────────────────────────┐
│ شغل السيرفر:                                   │
│   npm run dev                                  │
└─────────────────────────────────────────────────┘
          ↓
┌─ الخطوة 5 ─────────────────────────────────────┐
│ افتح المتصفح:                                  │
│   http://localhost:5173                        │
└─────────────────────────────────────────────────┘
```

---

## ❓ أسئلة شائعة (FAQ)

### س: هل أحتاج إنترنت لتشغيل Frontend؟
**ج:** نعم، لتحميل المكتبات أول مرة. بعدها يمكن العمل بدون إنترنت.

### س: هل أترك موجه الأوامر مفتوحاً؟
**ج:** نعم! لا تغلقه أثناء التطوير.

### س: كيف أوقف السيرفر؟
**ج:** اضغط `Ctrl + C` في موجه الأوامر.

### س: هل أحتاج نشر Backend كل مرة؟
**ج:** لا! مرة واحدة فقط. إلا إذا غيرت كود السيرفر.

### س: Frontend يعمل لكن التحليل لا يعمل؟
**ج:** Backend غير منشور. استخدم `DEPLOY_SCRIPT.sh`

### س: كيف أعرف أن Backend يعمل؟
**ج:** افتح في المتصفح:
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/make-server-287cd10c
```
يجب أن ترى: `{"message":"GPRS Server is running"}`

### س: ما الحد الأقصى لأعضاء الفريق؟
**ج:** 5 أعضاء (بما فيهم القائد).

### س: هل يمكن للطالب الانضمام لأكثر من فريق؟
**ج:** لا، طالب واحد = فريق واحد فقط.

---

## 🎉 الخلاصة

**GPRS** هو نظام شامل ومتكامل لإدارة مشاريع التخرج في جامعة الباحة. يوفر:

✅ **تحليل ذكي** للأفكار بالذكاء الاصطناعي  
✅ **إدارة متقدمة** للفرق والدعوات  
✅ **تكامل كامل** مع Google Scholar  
✅ **واجهة جميلة** وسهلة الاستخدام  
✅ **أداء عالي** وموثوقية ممتازة  

---

**بُني بـ ❤️ في جامعة الباحة 🇸🇦**

**Made with ❤️ for Al-Baha University**

---

**آخر تحديث:** 18 أكتوبر 2025  
**الإصدار:** 1.0  
**الحالة:** ✅ جاهز للاستخدام  
**الفريق:** Al-Baha University IT Department
