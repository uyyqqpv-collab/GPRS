# ⚡ Error Summary - Quick Reference

## 🔴 Critical Errors

### 1. **Deployment Error 403 (Forbidden)**

**Error:**
```
XHR for ".../deploy" failed with status 403
```

**Cause:** Trying to deploy from Figma Make (not allowed)

**Solution:**
```bash
# Use REAL Terminal on your machine (not Figma console)
cd /path/to/project
supabase login
supabase link --project-ref qiniklfuoxykfrfzztie
supabase functions deploy make-server
```

📖 **Guide:** [FIX_403_ERROR.md](FIX_403_ERROR.md) | [حل_مشكلة_النشر_403.md](حل_مشكلة_النشر_403.md)

---

### 2. **Failed to generate embedding**

**Error:**
```
Analysis error: Error: Failed to generate embedding
```

**Cause:** Missing or invalid Gemini API key

**Solution:**
```bash
# Get key from: https://aistudio.google.com/apikey
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"
supabase functions deploy make-server
```

📖 **Guide:** [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md)

---

### 3. **Incorrect email or password**

**Error:**
```
Login failed: Incorrect email or password
```

**Cause:** Backend not deployed or no users exist

**Solution:**
```bash
# Deploy backend
supabase functions deploy make-server

# Or create new account in app
# Student: 443200001@stu.bu.edu.sa
# Supervisor: ahmed@bu.edu.sa
```

📖 **Guide:** [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md)

---

## 🟡 Common Errors

### 4. **Failed to fetch**

**Cause:** Backend not accessible

**Check:**
```bash
supabase functions list
# Should show: make-server (ACTIVE)

# Test endpoint:
curl https://qiniklfuoxykfrfzztie.supabase.co/functions/v1/make-server-287cd10c/health
```

**Solution:** Redeploy backend

---

### 5. **MongoDB connection failed**

**Cause:** IP not whitelisted

**Solution:**
1. Go to MongoDB Atlas
2. Network Access → Add IP → `0.0.0.0/0`
3. Wait 1 minute
4. Redeploy: `supabase functions deploy make-server`

---

### 6. **Invalid email format**

**For Students:**
- ✅ `443200001@stu.bu.edu.sa`
- ❌ `ahmed@stu.bu.edu.sa`

**For Supervisors:**
- ✅ `ahmed.ali@bu.edu.sa`
- ❌ `443200001@bu.edu.sa`

---

## 🛠️ Environment Errors

### 7. **supabase: command not found**

```bash
npm install -g supabase
```

---

### 8. **Not logged in**

```bash
supabase login
# Browser will open for authentication
```

---

### 9. **Project not found**

```bash
supabase link --project-ref qiniklfuoxykfrfzztie
```

---

## 📊 Error Priority

| Priority | Error | Action |
|----------|-------|--------|
| 🔴 **CRITICAL** | 403 Forbidden | Use real Terminal, not Figma |
| 🔴 **CRITICAL** | Failed to generate embedding | Add Gemini API key |
| 🟡 **HIGH** | Incorrect email or password | Deploy backend |
| 🟡 **HIGH** | MongoDB connection failed | Whitelist IP: 0.0.0.0/0 |
| 🟢 **MEDIUM** | Failed to fetch | Check backend status |
| 🟢 **MEDIUM** | Invalid email format | Use correct format |

---

## 🎯 Quick Checklist

Before starting, ensure:

- [ ] ✅ **Using REAL Terminal** (not Figma console)
- [ ] ✅ **Supabase CLI installed:** `npm install -g supabase`
- [ ] ✅ **Logged in:** `supabase login`
- [ ] ✅ **Project linked:** `supabase link --project-ref qiniklfuoxykfrfzztie`
- [ ] ✅ **MongoDB URI added:** `supabase secrets set MONGODB_URI="..."`
- [ ] ✅ **Gemini key added:** `supabase secrets set GEMINI_API_KEY="..."`
- [ ] ✅ **Backend deployed:** `supabase functions deploy make-server`
- [ ] ✅ **MongoDB IP whitelisted:** `0.0.0.0/0`

---

## 🚀 Quick Start (All Errors Fixed)

```bash
# 1. Download project from Figma Make
# 2. Extract to your computer
# 3. Open REAL Terminal/PowerShell

# 4. Navigate to project
cd /path/to/project

# 5. Login & link
supabase login
supabase link --project-ref qiniklfuoxykfrfzztie

# 6. Add secrets
supabase secrets set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/GPRS?retryWrites=true&w=majority"
supabase secrets set GEMINI_API_KEY="AIzaSyXXXXXXXXXXXXXXXXXXXX"

# 7. Deploy
supabase functions deploy make-server

# 8. Run
npm install
npm run dev
```

Open: http://localhost:5173

---

## 📚 Detailed Guides

| Error | Guide |
|-------|-------|
| 403 Deployment | [FIX_403_ERROR.md](FIX_403_ERROR.md) |
| Failed embedding | [حل_مشكلة_التحليل_الذكي.md](حل_مشكلة_التحليل_الذكي.md) |
| Login failed | [حل_مشكلة_تسجيل_الدخول.md](حل_مشكلة_تسجيل_الدخول.md) |
| All errors | [TROUBLESHOOTING.md](TROUBLESHOOTING.md) |
| Quick solutions | [حلول_سريعة.md](حلول_سريعة.md) |
| Complete setup | [SETUP_COMPLETE_GUIDE.md](SETUP_COMPLETE_GUIDE.md) |

---

## 🔍 Diagnostic Commands

```bash
# Check Supabase CLI
supabase --version

# Check login status
supabase projects list

# Check functions
supabase functions list

# Check secrets
supabase secrets list

# View logs
supabase functions logs make-server

# Test health
curl https://qiniklfuoxykfrfzztie.supabase.co/functions/v1/make-server-287cd10c/health
```

---

## 💡 Key Points

1. ⛔ **CANNOT deploy from Figma Make** - Use real Terminal!
2. ✅ **ALL services are FREE** (Supabase, MongoDB, Gemini)
3. ✅ **Takes 5-10 minutes** if you have API keys ready
4. ✅ **Backend MUST be deployed** for system to work
5. ✅ **Check logs first** when debugging: `supabase functions logs make-server`

---

## 🆘 Still Having Issues?

1. **Read:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. **Check logs:** `supabase functions logs make-server`
3. **Verify secrets:** `supabase secrets list`
4. **Test endpoint:** Test health endpoint with curl
5. **Start fresh:** Delete `.supabase` folder and re-link project

---

**Good luck! 🚀**

Follow these solutions and your system will work perfectly!
