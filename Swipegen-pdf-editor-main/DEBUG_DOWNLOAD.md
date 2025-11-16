# Download Debugging Guide

## How to Debug Download Issues

### Step 1: Check Backend Server
1. Open terminal/command prompt
2. Navigate to backend folder: `cd Swipegen-pdf-editor-main/backend`
3. Start server: `node server.js`
4. You should see: `🚀 Backend server running on http://localhost:5000`

### Step 2: Check Browser Console
1. Open your PDF editor in browser
2. Press `F12` to open Developer Tools
3. Go to **Console** tab
4. Click the Download button
5. Look for messages starting with `[Download]`

### Step 3: Check Backend Console
Look for messages starting with `[Download]` in your terminal where the server is running.

### Step 4: Check Network Tab
1. In Developer Tools, go to **Network** tab
2. Click Download button
3. Look for requests to `/api/download` or `/api/download-file`
4. Click on the request to see:
   - Request URL
   - Response status
   - Response body

## Common Errors and Solutions

### Error: "Backend server is not reachable"
**Solution:** Make sure the backend server is running on port 5000

### Error: "File not found"
**Check:**
- Backend console will show available files
- Make sure the filename matches exactly (including spaces)
- Check the `uploads` folder in backend directory

### Error: "Connection refused" or "ERR_CONNECTION_REFUSED"
**Solution:**
- Backend server is not running
- Wrong port number
- Firewall blocking connection

### Error: "HTTP 404: File not found"
**Check backend console for:**
- `[Download] Requested filename: ...`
- `[Download] Available files in uploads: ...`
- Compare the requested filename with available files

### Error: "HTTP 500: Internal Server Error"
**Check backend console for:**
- Error messages
- Stack traces
- File path issues

## Testing the Download Endpoint Directly

You can test the download endpoint directly in your browser:

1. If you have a file named `test.pdf` in uploads folder:
   ```
   http://localhost:5000/api/download-file/test.pdf
   ```

2. If filename has spaces, encode it:
   ```
   http://localhost:5000/api/download-file/edited-SwipeGen%20Brochure.pdf
   ```

## What to Report

If download still doesn't work, please provide:

1. **Browser Console Output** - Copy all `[Download]` messages
2. **Backend Console Output** - Copy all `[Download]` messages  
3. **Network Tab** - Screenshot of the failed request
4. **Error Message** - Exact error message shown to user
5. **Filename** - The PDF filename you're trying to download


