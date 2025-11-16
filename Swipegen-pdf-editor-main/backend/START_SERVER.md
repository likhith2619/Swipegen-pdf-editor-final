# 🚀 How to Start the Backend Server

## Quick Start

1. **Open Terminal/Command Prompt**

2. **Navigate to backend folder:**
   ```bash
   cd Swipegen-pdf-editor-main/backend
   ```
   
   Or if you're already in the project root:
   ```bash
   cd backend
   ```

3. **Install dependencies (if not already done):**
   ```bash
   npm install
   ```

4. **Start the server:**
   ```bash
   node server.js
   ```

5. **You should see:**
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

## ✅ Test the Backend

Open these URLs in your browser to test:

1. **Health Check:**
   ```
   http://localhost:5000/api/health
   ```
   Should return: `{"status":"OK","message":"Backend server is running",...}`

2. **Root Endpoint:**
   ```
   http://localhost:5000/
   ```
   Should return API information

## ❌ Common Issues

### "Port 5000 already in use"
**Solution:** Another process is using port 5000. Either:
- Stop the other process
- Change PORT in server.js to a different number (e.g., 5001)

### "Cannot find module 'express'"
**Solution:** Run `npm install` in the backend folder

### "EADDRINUSE: address already in use"
**Solution:** Port is already taken. Kill the process or use a different port.

## 🔧 Troubleshooting

If the frontend still shows "Backend not found":

1. **Check if server is running:**
   - Look at the terminal - you should see the startup message
   - Try opening http://localhost:5000/api/health in browser

2. **Check the port:**
   - Backend uses port 5000 by default
   - Frontend expects http://localhost:5000
   - Make sure they match

3. **Check firewall:**
   - Windows Firewall might be blocking localhost connections
   - Try disabling firewall temporarily to test

4. **Check browser console:**
   - Press F12 → Console tab
   - Look for error messages
   - Check Network tab to see if requests are being made

## 📝 Notes

- Keep the terminal window open while using the app
- The server must be running for upload/download to work
- If you close the terminal, the server stops
- To stop the server: Press `Ctrl+C` in the terminal


