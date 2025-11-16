# 🚀 Quick Fix Guide

## Step 1: Start the Backend Server

**Open Terminal/Command Prompt and run:**

```bash
cd Swipegen-pdf-editor-main/backend
node server.js
```

**You MUST see this message:**
```
═══════════════════════════════════════════════════════
🚀 Backend server running!
📍 Server URL: http://localhost:5000
...
✅ Server is ready to accept connections
✅ CORS is enabled for all origins
═══════════════════════════════════════════════════════
```

**If you DON'T see this, the server is NOT running!**

---

## Step 2: Test the Backend

**Open a new browser tab and go to:**
```
http://localhost:5000/api/health
```

**You should see:**
```json
{"status":"OK","message":"Backend server is running",...}
```

**If you see "Cannot reach page" or "Connection refused":**
- Server is NOT running - go back to Step 1
- Port 5000 might be in use - check error message

---

## Step 3: Open Your Frontend

**Open the frontend HTML file:**
- `Swipegen-pdf-editor-main/frontend/index.html`

**Check the browser console (F12):**
- Should see: `[Backend] Health check successful`
- Should see: `Backend connected!` message

**If you see "Backend not found":**
- Make sure server is running (Step 1)
- Refresh the page
- Check browser console for errors

---

## Step 4: Test Download

1. Upload a PDF file
2. Make at least ONE text edit (click text, change it, click Apply)
3. Click Download button
4. Check browser console (F12) for `[Download]` messages
5. Check backend terminal for `[Download]` messages

---

## 🔍 What to Check if It Still Doesn't Work

### Browser Console (F12 → Console)
- Look for RED error messages
- Look for `[Download]` or `[Backend]` messages
- Copy ALL error messages

### Backend Terminal
- Look for error messages
- Look for `[Download]` messages
- Check if file paths are correct

### Network Tab (F12 → Network)
- Click Download button
- Look for request to `/api/download`
- Check status code (should be 200)
- Check response

---

## ❌ Common Errors

### "Backend not found"
→ **Server is not running** - Start it with `node server.js`

### "Connection refused"
→ **Server is not running** or **wrong port**

### "File not found"
→ **Check backend console** - it will show available files

### "Edits array is required"
→ **Make at least one edit** before downloading

### "Server error: 500"
→ **Check backend console** for detailed error message

---

## 🆘 Still Not Working?

**Run the test script:**
```bash
cd Swipegen-pdf-editor-main/backend
node test-server.js
```

This will tell you if the backend is reachable.

**Then provide:**
1. Browser console output (all errors)
2. Backend console output (all errors)
3. What happens when you click Download
4. Any error messages shown to user


