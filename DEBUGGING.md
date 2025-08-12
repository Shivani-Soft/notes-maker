# 🐛 Debugging Guide - API Response Issues

## 🚨 **Current Issue**
The API is returning HTML instead of JSON, causing the error: "Unexpected token '<', "<!DOCTYPE "... is not valid JSON"

## 🔍 **Root Cause Analysis**

This error typically occurs when:
1. **API route not found** - Returns 404 HTML page
2. **Server error** - Returns 500 HTML error page
3. **Build issues** - API routes not compiled properly
4. **Environment issues** - Missing configuration

## 🛠️ **Step-by-Step Debugging**

### **Step 1: Verify API Routes**
Check if the API routes are accessible:

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Expected response:
# {"status":"healthy","timestamp":"...","message":"API is working correctly"}
```

### **Step 2: Check Development Server**
The API routes might not be recognized. Try:

```bash
# Stop the current server (Ctrl+C)
# Clear Next.js cache
rm -rf .next

# Restart development server
npm run dev
```

### **Step 3: Verify Environment Variables**
Check if `.env.local` exists and contains the API key:

```bash
# Check if file exists
ls -la .env.local

# View contents (replace with your actual API key)
cat .env.local
# Should contain: OPENAI_API_KEY=sk-...
```

### **Step 4: Test API Route Directly**
Use the test endpoint to verify LangChain works:

```bash
# Test with a known video ID
curl -X GET "http://localhost:3000/api/test?videoId=dQw4w9WgXcQ"
```

### **Step 5: Check Server Logs**
Watch the terminal for API route logs:

```bash
# Look for these log messages when making a request:
# "API route called with method: POST"
# "Request body parsed successfully, videoId: [ID]"
# "Creating LangChain YouTube loader..."
```

## 🔧 **Common Solutions**

### **Solution 1: Restart Development Server**
```bash
# Stop server (Ctrl+C)
npm run dev
```

### **Solution 2: Clear Next.js Cache**
```bash
rm -rf .next
npm run dev
```

### **Solution 3: Check File Permissions**
```bash
# Ensure .env.local is readable
chmod 600 .env.local
```

### **Solution 4: Verify Dependencies**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📋 **Debugging Checklist**

- [ ] Development server restarted
- [ ] `.env.local` file exists and contains API key
- [ ] API health endpoint responds correctly
- [ ] Server logs show API route calls
- [ ] No TypeScript compilation errors
- [ ] All dependencies properly installed

## 🎯 **Expected Behavior**

### **Successful Request Flow:**
1. Frontend sends POST to `/api/transcript`
2. Server logs: "API route called with method: POST"
3. Server logs: "Request body parsed successfully, videoId: [ID]"
4. Server logs: "Creating LangChain YouTube loader..."
5. Server returns JSON response with notes

### **Error Response Flow:**
1. Server returns JSON error (never HTML)
2. Error format: `{"error": "description", "details": "..."}`
3. Frontend displays user-friendly error message

## 🚨 **Emergency Fixes**

### **If API routes still don't work:**
1. **Check Next.js version**: Ensure you're using Next.js 13+ with app directory
2. **Verify file structure**: API routes must be in `src/app/api/[route]/route.ts`
3. **Check imports**: Ensure all imports are correct
4. **Restart everything**: Stop server, clear cache, restart

### **If environment variables aren't loading:**
1. **File naming**: Must be `.env.local` (not `.env`)
2. **File location**: Must be in project root
3. **Restart server**: Environment variables require server restart
4. **Check syntax**: No spaces around `=` in `.env.local`

## 📞 **Still Having Issues?**

If the problem persists:

1. **Check browser console** for JavaScript errors
2. **Check terminal** for server errors
3. **Verify network tab** in browser dev tools
4. **Test with simple API endpoint** first
5. **Check if other API routes work**

## 🔍 **Advanced Debugging**

### **Enable Next.js Debug Logs:**
```bash
DEBUG=* npm run dev
```

### **Check Next.js Build:**
```bash
npm run build
```

### **Verify TypeScript:**
```bash
npx tsc --noEmit
```

---

**Remember**: The most common fix is **restarting the development server** after making changes to API routes or environment variables.
