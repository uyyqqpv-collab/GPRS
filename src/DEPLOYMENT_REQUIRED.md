# ⚠️ DEPLOYMENT REQUIRED - Read First!

## 🚨 Current Errors

You're seeing these errors:

```
❌ Analysis error: Error: Failed to generate embedding
❌ XHR for ".../deploy" failed with status 403 (Forbidden)
```

---

## 💡 Why This Happens

### **Error 403 (Forbidden):**
**Figma Make does NOT have permission to deploy Edge Functions to Supabase!**

This is **NOT a code error** - it's a security limitation of the environment.

### **Failed to generate embedding:**
The Gemini API key is not configured in Supabase Secrets.

---

## ✅ The Only Solution

**You MUST deploy the backend from your local machine using Supabase CLI**

The system will not work without this step!

---

## 🚀 Deployment Steps (5 minutes)

### **Step 1: Install Supabase CLI**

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

### **Step 2: Download the Project**

**Option A: From Figma Make**
1. Click **Download** button in Figma Make
2. Extract the ZIP file
3. Open PowerShell/Terminal in the folder

**Option B: Clone/Copy**
Copy all files to a new folder on your computer

---

### **Step 3: Login & Link**

```bash
# Login to Supabase
supabase login

# Link to project (Project ID: qiniklfuoxykfrfzztie)
supabase link --project-ref qiniklfuoxykfrfzztie
```

When asked for **Database Password**: Just press `Enter` (we use MongoDB only)

---

### **Step 4: Get Gemini API Key**

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with Google account
3. Click **"Get API key"**
4. Click **"Create API key in new project"**
5. Copy the key (starts with `AIzaSy...`)

---

### **Step 5: Get MongoDB URI**

#### **If you have MongoDB Atlas:**

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. **Database** → **Connect** → **Drivers**
3. Copy Connection String
4. Replace `<password>` with actual password
5. Add database name `/GPRS` at the end

**Example:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/GPRS?retryWrites=true&w=majority
```

#### **If you don't have an account:**

Follow instructions in: [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) - MongoDB section

---

### **Step 6: Add Secrets**

```bash
# Add MongoDB URI (replace with yours)
supabase secrets set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"

# Add Gemini API Key (replace with yours)
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"
```

**⚠️ Important:**
- Replace values with your actual keys
- Don't leave spaces around `=`
- Use quotes `"` around values

---

### **Step 7: Deploy Backend**

```bash
supabase functions deploy make-server
```

✅ Wait 10-30 seconds for success message

---

### **Step 8: Verify Deployment**

```bash
# List functions
supabase functions list

# Should show: make-server (ACTIVE)
```

---

### **Step 9: Run Frontend**

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open browser: **http://localhost:5173**

---

## 🧪 Test the System

### **1. Create Account:**

**For Students:**
- Email: `443200001@stu.bu.edu.sa` (student ID)
- Password: 8+ chars, uppercase, number, symbol

**For Supervisors:**
- Email: `ahmed@bu.edu.sa`
- Password: 8+ chars, uppercase, number, symbol

---

### **2. Complete Profile:**

Fill all required fields

---

### **3. Test AI Analysis:**

1. Smart Hub → AI Text Analysis
2. Enter idea (30+ words):

```
An intelligent system to predict diabetes using artificial intelligence 
and machine learning. The system collects patient data such as age, weight, 
and blood sugar levels, then uses advanced algorithms to predict the 
probability of disease. The project aims to help doctors with early detection.
```

3. Click **Analyze**
4. Wait 5-10 seconds

✅ **Should work now!**

---

## 🐛 Troubleshooting

### **"Incorrect email or password"**

```bash
# Create new account from the app
# Or add test users (check documentation)
```

---

### **"Failed to generate embedding"**

```bash
# Check secrets
supabase secrets list

# Should see GEMINI_API_KEY and MONGODB_URI

# If missing, repeat Step 6
```

---

### **"MongoDB connection failed"**

1. Go to MongoDB Atlas
2. **Network Access** → **Add IP** → `0.0.0.0/0`
3. Wait 1 minute
4. Redeploy Backend:
   ```bash
   supabase functions deploy make-server
   ```

---

## 📋 Complete Checklist

Before starting, ensure you have:

- [ ] ✅ Supabase account
- [ ] ✅ MongoDB Atlas account
- [ ] ✅ Google account (for Gemini API)
- [ ] ✅ Supabase CLI installed
- [ ] ✅ Node.js 18+ installed
- [ ] ✅ Project downloaded on your machine

---

## 📚 Additional Resources

| File | Purpose |
|------|---------|
| [START_HERE.md](START_HERE.md) | Quick start guide |
| [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) | Complete setup guide (detailed) |
| [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md) | **Fix 403 deployment error** (Arabic) |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Troubleshoot all errors |
| [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) | Keys checklist |

---

## ⚡ Quick Method (if keys are ready)

```bash
# 1. Login & link
supabase login
supabase link --project-ref qiniklfuoxykfrfzztie

# 2. Add secrets
supabase secrets set MONGODB_URI="mongodb+srv://..."
supabase secrets set GEMINI_API_KEY="AIzaSy..."

# 3. Deploy
supabase functions deploy make-server

# 4. Run
npm install
npm run dev
```

---

## 🎯 Problem Summary

```
┌─────────────────────────────────────────────────────┐
│  ❌ Problem: Figma Make cannot deploy backend       │
├─────────────────────────────────────────────────────┤
│  ✅ Solution: Use Supabase CLI on your machine     │
├─────────────────────────────────────────────────────┤
│  📦 Required:                                       │
│     1. Supabase CLI                                │
│     2. MongoDB URI                                 │
│     3. Gemini API Key                              │
│     4. Deploy backend from your machine            │
└─────────────────────────────────────────────────────┘
```

---

## 💬 FAQ

### **Q: Can I run the system without deploying backend?**
**A:** No, backend is required for all system functions.

### **Q: Is deployment difficult?**
**A:** No, just 5-7 commands and you're done!

### **Q: Do I need to pay?**
**A:** No, all services are free:
- ✅ Supabase: Free tier
- ✅ MongoDB Atlas: M0 free tier
- ✅ Gemini API: Free (1500 requests/day)

### **Q: How long does it take?**
**A:** 
- If keys are ready: **3 minutes**
- From scratch (creating accounts): **15 minutes**

---

## 📞 Need Help?

1. Check [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md)
2. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
3. View logs: `supabase functions logs make-server`

---

**Good luck! 🚀**

Follow the steps above carefully and the system will work successfully!
