# 🔧 Troubleshooting Guide - PDF Editor

## Common Errors and Solutions

### ❌ Error: "Backend not found. Download will not work."

**Solution:**
1. Open terminal/command prompt
2. Navigate to: `Swipegen-pdf-editor-main/backend`
3. Run: `node server.js`
4. You should see: `🚀 Backend server running!`
5. Refresh your browser page

**Test:** Open `http://localhost:5000/api/health` in browser - should return JSON

---

### ❌ Error: "Cannot reach backend server"

**Check:**
1. Is the server running? (Check terminal)
2. Is port 5000 free? (Try changing PORT in server.js)
3. Is firewall blocking? (Temporarily disable to test)
4. Try: `http://127.0.0.1:5000/api/health` instead of `localhost`

---

### ❌ Error: "Download failed" or "Connection refused"

**Possible causes:**
1. **Server not running** - Start it with `node server.js`
2. **Wrong port** - Check if server is on port 5000
3. **CORS issue** - Should be fixed, but check browser console
4. **File not found** - Check backend console for file path errors

**Debug steps:**
1. Open browser console (F12)
2. Look for `[Download]` messages
3. Check Network tab for failed requests
4. Check backend terminal for error messages

---

### ❌ Error: "File not found" when downloading

**Check:**
1. Backend console will show: `[Download] Available files in uploads: [...]`
2. Compare requested filename with available files
3. Make sure file was uploaded successfully
4. Check `backend/uploads` folder exists and has files

---

### ❌ Error: "Server error: 500"

**Check backend console for:**
- PDF processing errors
- Font loading errors
- File system errors

**Common fixes:**
- Make sure `backend/uploads` folder exists
- Make sure `backend/fonts` folder exists (optional)
- Check if PDF file is corrupted

---

### ❌ Error: "Edits array is required"

**This means:**
- You clicked Download without making any edits
- The system requires at least one edit to download

**Solution:**
- Make at least one text edit before downloading
- Or the system should download original file (check code)

---

## 🔍 How to Debug

### Step 1: Check Browser Console
1. Press F12
2. Go to Console tab
3. Look for red error messages
4. Look for `[Download]` or `[Backend]` messages

### Step 2: Check Backend Console
1. Look at terminal where server is running
2. Look for error messages
3. Look for `[Download]` messages
4. Check what files are available

### Step 3: Test Backend Directly
Open these URLs in browser:
- `http://localhost:5000/` - Should show API info
- `http://localhost:5000/api/health` - Should return `{"status":"OK"}`

### Step 4: Check Network Tab
1. Press F12 → Network tab
2. Click Download button
3. Look for requests to `/api/download`
4. Check status code (should be 200)
5. Check response

---

## ✅ Quick Fix Checklist

- [ ] Backend server is running (`node server.js`)
- [ ] Server shows startup message
- [ ] Can access `http://localhost:5000/api/health`
- [ ] Browser console shows "Backend connected!"
- [ ] No CORS errors in console
- [ ] PDF file was uploaded successfully
- [ ] At least one edit was made (if required)

---

## 🆘 Still Not Working?

**Please provide:**
1. **Browser Console Output** - Copy all error messages
2. **Backend Console Output** - Copy all error messages
3. **Network Tab** - Screenshot of failed request
4. **Exact Error Message** - What the user sees
5. **Steps to Reproduce** - What you did before error

---

## 📝 Server Startup Checklist

When you run `node server.js`, you should see:

```
═══════════════════════════════════════════════════════
🚀 Backend server running!
📍 Server URL: http://localhost:5000
📍 Health check: http://localhost:5000/api/health
📍 Upload endpoint: http://localhost:5000/api/upload
📍 Download endpoint: http://localhost:5000/api/download
═══════════════════════════════════════════════════════
✅ Server is ready to accept connections
✅ CORS is enabled for all origins
═══════════════════════════════════════════════════════
```

If you DON'T see this, there's a problem with the server startup.


