# 🔴 Fix 403 Deployment Error

## ❌ The Error

```
Error while deploying: XHR for ".../deploy" failed with status 403 (Forbidden)
```

---

## 🎯 Why This Happens

**403 Forbidden** means:

❌ **You're trying to deploy from inside Figma Make** - This is NOT allowed due to security restrictions!

Figma Make doesn't have permission to deploy Edge Functions to Supabase.

---

## ✅ The ONLY Solution

**You MUST use your real Terminal/PowerShell on your local machine**

---

## 🚀 Quick Fix (3 Steps)

### **Step 1: Download the Project**

In Figma Make:
- Click **Download** button
- Extract the ZIP file to your computer
- Remember the folder location

---

### **Step 2: Open Real Terminal**

**Windows:**
- Press `Win + X`
- Click **Windows PowerShell** or **Terminal**

**macOS/Linux:**
- Press `Cmd + Space`
- Type "Terminal" and press Enter

---

### **Step 3: Deploy from Terminal**

```bash
# Navigate to project folder
cd "C:\path\to\your\downloaded\project"

# Login to Supabase
supabase login

# Link project
supabase link --project-ref qiniklfuoxykfrfzztie

# Add secrets (replace with your actual keys)
supabase secrets set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"

# Deploy!
supabase functions deploy make-server
```

✅ **Wait 10-30 seconds** for deployment to complete

---

## 📋 What You Need

Before deploying, make sure you have:

- [ ] ✅ **Supabase CLI installed**
  ```bash
  npm install -g supabase
  ```

- [ ] ✅ **Supabase account** - [Sign up](https://supabase.com)

- [ ] ✅ **MongoDB URI** - Get from [MongoDB Atlas](https://cloud.mongodb.com)
  - Create free cluster (M0)
  - Get connection string
  - Add `/GPRS` at the end
  - Example: `mongodb+srv://user:pass@cluster.mongodb.net/GPRS?retryWrites=true&w=majority`

- [ ] ✅ **Gemini API Key** - Get from [Google AI Studio](https://aistudio.google.com/apikey)
  - Click "Get API key"
  - Click "Create API key in new project"
  - Copy the key (starts with `AIzaSy...`)

---

## 🔧 Step-by-Step Guide

### **1. Install Supabase CLI**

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

**Verify installation:**
```bash
supabase --version
```

---

### **2. Login to Supabase**

```bash
supabase login
```

This will:
- Open your browser
- Ask you to log in to Supabase
- Generate access token
- Return to terminal when done

---

### **3. Link Your Project**

```bash
supabase link --project-ref qiniklfuoxykfrfzztie
```

When asked for **Database Password**: Just press `Enter` (we use MongoDB)

---

### **4. Get MongoDB URI**

#### **Option A: You have MongoDB Atlas account**

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. **Database** → **Connect** → **Drivers**
3. Copy connection string
4. Replace `<password>` with actual password
5. Add `/GPRS` at the end

**Result:**
```
mongodb+srv://username:MyPassword123@cluster0.xxxxx.mongodb.net/GPRS?retryWrites=true&w=majority
```

#### **Option B: Create new MongoDB account**

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Sign up (free)
3. Create **Shared** cluster (M0 - Free)
4. **Database Access** → Create user
5. **Network Access** → Add IP `0.0.0.0/0`
6. Get connection string (step 2-5 from Option A)

---

### **5. Get Gemini API Key**

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with Google account
3. Click **"Get API key"**
4. Click **"Create API key in new project"**
5. Copy the key (starts with `AIzaSy...`)

**Test your key:**
```bash
curl "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY_HERE"
```

Should return JSON with models list.

---

### **6. Add Secrets to Supabase**

```bash
# Add MongoDB URI
supabase secrets set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"

# Add Gemini API Key
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"
```

**⚠️ Important:**
- Replace with YOUR actual keys
- Use quotes `"` around values
- No spaces around `=`

**Verify secrets:**
```bash
supabase secrets list
```

Should show:
```
GEMINI_API_KEY
MONGODB_URI
```

---

### **7. Deploy Backend**

```bash
supabase functions deploy make-server
```

✅ Wait 10-30 seconds

**Success message:**
```
✅ Deployed Function make-server successfully
```

---

### **8. Verify Deployment**

```bash
# List functions
supabase functions list

# Should show: make-server (ACTIVE)

# Test health endpoint
curl https://qiniklfuoxykfrfzztie.supabase.co/functions/v1/make-server-287cd10c/health
```

**Expected response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

---

### **9. Run Frontend**

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open browser: **http://localhost:5173**

---

## 🧪 Test the System

### **Create Account:**

**Student:**
- Email: `443200001@stu.bu.edu.sa` (use student ID)
- Password: 8+ chars, uppercase, number, symbol

**Supervisor:**
- Email: `ahmed.ali@bu.edu.sa`
- Password: 8+ chars, uppercase, number, symbol

### **Test AI Analysis:**

1. Go to **Smart Hub** → **AI Text Analysis**
2. Enter project idea (30+ words)
3. Click **Analyze**
4. Wait 5-10 seconds

✅ **Should work now!**

---

## 🐛 Common Issues

### **"supabase: command not found"**

```bash
# Install Supabase CLI
npm install -g supabase

# Or use scoop (Windows)
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

---

### **"Not logged in"**

```bash
supabase login
```

Browser will open for authentication.

---

### **"Project not found"**

```bash
# Check project ID is correct
supabase link --project-ref qiniklfuoxykfrfzztie

# Or get your project ID from:
# Dashboard → Settings → General → Reference ID
```

---

### **"Invalid database password"**

Just press `Enter` when asked for database password (we use MongoDB, not Supabase DB).

---

### **"Failed to generate embedding"**

```bash
# Check secrets are added
supabase secrets list

# If missing, add them again
supabase secrets set GEMINI_API_KEY="AIzaSy..."

# Redeploy
supabase functions deploy make-server
```

---

### **"MongoDB connection failed"**

1. Go to MongoDB Atlas
2. **Network Access** → **Add IP Address** → `0.0.0.0/0`
3. Wait 1 minute
4. Redeploy backend

---

## 💡 Key Points

1. ⛔ **CANNOT deploy from Figma Make** - Use real terminal!
2. ✅ **MUST use Supabase CLI** on your local machine
3. ✅ **Download project** from Figma Make first
4. ✅ **Get API keys** before deploying
5. ✅ **All services are FREE** (Supabase, MongoDB, Gemini)

---

## 📚 Additional Resources

| File | Description |
|------|-------------|
| [DEPLOYMENT_REQUIRED.md](DEPLOYMENT_REQUIRED.md) | Detailed deployment guide |
| [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) | Complete setup guide |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Troubleshoot all errors |
| [API_KEYS_CHECKLIST.md](API_KEYS_CHECKLIST.md) | API keys checklist |

---

## 🎯 Quick Summary

```
┌─────────────────────────────────────────────────┐
│  ❌ Problem: Cannot deploy from Figma Make     │
├─────────────────────────────────────────────────┤
│  ✅ Solution:                                   │
│     1. Download project                        │
│     2. Open real Terminal/PowerShell           │
│     3. supabase login                          │
│     4. supabase link --project-ref ...         │
│     5. supabase secrets set ...                │
│     6. supabase functions deploy make-server   │
└─────────────────────────────────────────────────┘
```

---

## 📞 Need Help?

1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. View logs: `supabase functions logs make-server`
3. Test health: `curl https://qiniklfuoxykfrfzztie.supabase.co/functions/v1/make-server-287cd10c/health`

---

**Good luck! 🚀**

Follow these steps carefully and the system will work successfully!
