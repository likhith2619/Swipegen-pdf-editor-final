const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

const app = express();
const PORT = 5000;

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
const fontsDir = path.join(__dirname, 'fonts');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
// Optional fonts directory (create if user wants to drop custom fonts)
if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true });
}

// CORS configuration - Allow all origins for development
// This ensures the frontend can connect regardless of how it's served (file://, localhost, etc.)
app.use(cors({ 
    origin: '*', // Allow all origins in development
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: false
}));

// Log CORS requests for debugging
app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        console.log('[CORS] Preflight request from:', req.headers.origin || 'unknown');
    }
    next();
});
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

// Helper function to sanitize filenames for storage (keeps spaces but removes dangerous chars)
function sanitizeFilename(filename) {
    // Decode URL-encoded filename if needed
    try {
        filename = decodeURIComponent(filename);
    } catch (e) {
        // If decoding fails, use as-is
    }
    // Remove only dangerous characters (directory traversal, etc.) but keep spaces
    // This allows readable filenames while preventing security issues
    const ext = path.extname(filename);
    const name = path.basename(filename, ext);
    // Remove only dangerous characters: .. / \ and null bytes
    return name.replace(/\.\./g, '').replace(/[\/\\\x00]/g, '_') + ext;
}

// Multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage: storage });

// --- API ROUTES ---

// Health check endpoint - should be accessible without CORS issues
app.get('/api/health', (req, res) => {
    console.log('[Health] Health check requested from:', req.headers.origin || 'unknown');
    res.json({ 
        status: 'OK',
        message: 'Backend server is running',
        timestamp: new Date().toISOString(),
        port: PORT
    });
});

// Root endpoint (optional)
app.get('/', (req, res) => {
    res.json({ 
        message: 'PDF Editor Backend API',
        status: 'running',
        endpoints: {
            health: '/api/health',
            upload: '/api/upload',
            download: '/api/download',
            downloadFile: '/api/download-file/:filename'
        }
    });
});

app.post('/api/upload', upload.single('pdf'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded.' });
    res.json({ success: true, file: { ...req.file, url: `/uploads/${req.file.filename}` } });
});

// **FINAL FIX**: Correctly positions text by using the y-coordinate directly
// This endpoint now returns the PDF directly instead of a URL
app.post('/api/download', async (req, res) => {
    const { filename, edits } = req.body;
    
    // Validate request
    if (!filename) {
        return res.status(400).json({ success: false, error: 'Filename is required.' });
    }
    if (!edits || !Array.isArray(edits) || edits.length === 0) {
        return res.status(400).json({ success: false, error: 'Edits array is required and must not be empty.' });
    }

    const filePath = path.join(uploadsDir, filename);
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ success: false, error: `Original file not found: ${filename}` });
    }

    try {
        const pdfBytes = await fs.promises.readFile(filePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);

        // Cache embedded fonts per request so we only embed once
        const embeddedFonts = new Map();
        const getEmbeddedFont = async (family) => {
            // 1) Try to load a custom TTF/OTF from backend/fonts when present
            //    Expected filenames (case-insensitive): Arial.ttf, Helvetica.ttf, TimesNewRoman.ttf, CourierNew.ttf
            const filenameMap = {
                'Arial': 'Arial.ttf',
                'Helvetica': 'Helvetica.ttf',
                'Times New Roman': 'TimesNewRoman.ttf',
                'Courier New': 'CourierNew.ttf',
            };
            const wantedFile = filenameMap[family];
            if (wantedFile) {
                const fullPath = path.join(fontsDir, wantedFile);
                if (fs.existsSync(fullPath)) {
                    if (!embeddedFonts.has(fullPath)) {
                        const fontBytes = await fs.promises.readFile(fullPath);
                        const f = await pdfDoc.embedFont(fontBytes);
                        embeddedFonts.set(fullPath, f);
                    }
                    return embeddedFonts.get(fullPath);
                }
            }

            // 2) Fallback to StandardFonts mapping
            const standardMap = {
                'Arial': StandardFonts.Helvetica, // closest available
                'Helvetica': StandardFonts.Helvetica,
                'Times New Roman': StandardFonts.TimesRoman,
                'Courier New': StandardFonts.Courier,
            };
            const key = standardMap[family] || StandardFonts.Helvetica;
            if (!embeddedFonts.has(key)) {
                const f = await pdfDoc.embedFont(key);
                embeddedFonts.set(key, f);
            }
            return embeddedFonts.get(key);
        };
        const pages = pdfDoc.getPages();

        for (const edit of edits) {
            // Validate edit object
            if (typeof edit.page !== 'number' || edit.page < 0 || edit.page >= pages.length) {
                console.warn(`Skipping invalid edit: page ${edit.page} out of range (0-${pages.length - 1})`);
                continue;
            }

            const page = pages[edit.page];
            if (!page) {
                console.warn(`Page ${edit.page} not found`);
                continue;
            }

            try {
                // **STEP 1: ERASE OLD TEXT**
                // Draw a white rectangle over the old text's location.
                // We use 'edit.y' directly, adjusting slightly for text baseline.
                const eraseX = edit.x || 0;
                const eraseY = (edit.y || 0) - ((edit.originalHeight || 12) * 0.2);
                const eraseWidth = (edit.originalWidth || 50) + 4;
                const eraseHeight = (edit.originalHeight || 12) + 4;

                page.drawRectangle({
                    x: eraseX - 2,
                    y: eraseY,
                    width: eraseWidth,
                    height: eraseHeight,
                    color: rgb(1, 1, 1), // White color
                });

                // **STEP 2: DRAW BACKGROUND COLOR (if specified)**
                if (edit.backgroundColor && edit.backgroundColor.r !== undefined) {
                    const bgColor = rgb(
                        edit.backgroundColor.r / 255, 
                        edit.backgroundColor.g / 255, 
                        edit.backgroundColor.b / 255
                    );
                    
                    // Draw background rectangle behind text
                    // Adjust position to cover the text area properly
                    const bgX = (edit.x || 0) - 2;
                    const bgY = (edit.y || 0) - (edit.originalHeight || 12) * 0.2;
                    const bgWidth = (edit.originalWidth || 50) + 4;
                    const bgHeight = (edit.originalHeight || 12) + 4;
                    
                    page.drawRectangle({
                        x: bgX,
                        y: bgY,
                        width: bgWidth,
                        height: bgHeight,
                        color: bgColor,
                    });
                }

                // **STEP 3: DRAW NEW TEXT**
                // Use the 'edit.y' coordinate directly, as both libraries measure from the bottom.
                const fontFamily = edit.fontFamily || 'Helvetica';
                const font = await getEmbeddedFont(fontFamily);
                const textSize = edit.size || 12;
                const textColor = edit.color 
                    ? rgb(edit.color.r / 255, edit.color.g / 255, edit.color.b / 255) 
                    : rgb(0, 0, 0);

                page.drawText(edit.text || '', {
                    x: edit.x || 0,
                    y: edit.y || 0,
                    font: font,
                    size: textSize,
                    color: textColor,
                });
            } catch (editError) {
                console.error(`Error processing edit on page ${edit.page}:`, editError);
                // Continue with other edits even if one fails
            }
        }

        const newPdfBytes = await pdfDoc.save();
        // Create a unique filename with timestamp to avoid conflicts
        const timestamp = Date.now();
        const baseFilename = path.basename(filename);
        const newFilename = `edited-${timestamp}-${baseFilename}`;
        const outputPath = path.join(uploadsDir, newFilename);
        
        console.log(`[Download] Saving edited PDF as: ${newFilename}`);
        console.log(`[Download] Full path: ${outputPath}`);
        
        await fs.promises.writeFile(outputPath, newPdfBytes);
        console.log(`[Download] File saved successfully, size: ${newPdfBytes.length} bytes`);

        // Return the PDF directly as a download response
        // This is more reliable than redirecting to another endpoint
        console.log(`[Download] Setting response headers...`);
        console.log(`[Download] PDF size: ${newPdfBytes.length} bytes`);
        
        // Validate PDF bytes
        if (!newPdfBytes || newPdfBytes.length === 0) {
            throw new Error('Generated PDF is empty');
        }
        
        // Check if PDF has valid header (PDF files start with %PDF)
        const pdfHeader = newPdfBytes.slice(0, 4);
        if (pdfHeader.toString() !== '%PDF') {
            console.error('[Download] WARNING: Generated file does not have valid PDF header!');
            console.error('[Download] First 20 bytes:', newPdfBytes.slice(0, 20));
        }
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="edited-${baseFilename}"`);
        res.setHeader('Content-Length', newPdfBytes.length);
        res.setHeader('Cache-Control', 'no-cache');
        
        console.log(`[Download] Sending PDF directly in response`);
        console.log(`[Download] Headers set, sending ${newPdfBytes.length} bytes`);
        
        // Send the PDF bytes directly
        res.send(Buffer.from(newPdfBytes));

    } catch (error) {
        console.error('═══════════════════════════════════════════════════════');
        console.error('❌ Error creating edited PDF:');
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('═══════════════════════════════════════════════════════');
        
        // Make sure we haven't already sent headers
        if (!res.headersSent) {
            res.status(500).json({ 
                success: false,
                error: error.message || 'Failed to edit PDF.',
                details: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        } else {
            console.error('⚠️  Headers already sent, cannot send error response');
        }
    }
});

// Download endpoint that forces file download (handles filename encoding properly)
app.get('/api/download-file/:filename', (req, res) => {
    try {
        // Decode the filename from URL
        let filename = decodeURIComponent(req.params.filename);
        console.log(`[Download] Requested filename: ${filename}`);
        
        // Security: prevent directory traversal
        if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            console.error(`[Download] Invalid filename detected: ${filename}`);
            return res.status(400).json({ error: 'Invalid filename' });
        }

        const filePath = path.join(uploadsDir, filename);
        console.log(`[Download] Looking for file at: ${filePath}`);
        
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            console.error(`[Download] File not found: ${filePath}`);
            // List available files for debugging
            try {
                const files = fs.readdirSync(uploadsDir);
                console.log(`[Download] Available files in uploads:`, files);
            } catch (e) {
                console.error(`[Download] Cannot read uploads directory:`, e);
            }
            return res.status(404).json({ 
                error: 'File not found',
                requested: filename,
                path: filePath
            });
        }
        
        console.log(`[Download] File found, size: ${fs.statSync(filePath).size} bytes`);

        // Get original filename for download (remove timestamp prefix if present)
        let downloadFilename = filename;
        if (filename.startsWith('edited-')) {
            downloadFilename = filename.replace(/^edited-\d+-/, 'edited-');
        }

        // Properly encode filename for Content-Disposition header (RFC 5987)
        // Handle spaces and special characters properly
        const encodedFilename = encodeURIComponent(downloadFilename).replace(/'/g, "\\'");
        
        // Set headers to force download
        res.setHeader('Content-Type', 'application/pdf');
        // Use both filename (for older browsers) and filename* (RFC 5987 for UTF-8)
        res.setHeader('Content-Disposition', 
            `attachment; filename="${downloadFilename.replace(/"/g, '\\"')}"; filename*=UTF-8''${encodedFilename}`
        );
        res.setHeader('Content-Length', fs.statSync(filePath).size);

        // Stream the file
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('Error streaming file:', error);
            if (!res.headersSent) {
                res.status(500).json({ error: 'Error reading file' });
            }
        });
    } catch (error) {
        console.error('Download error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to download file' });
        }
    }
});

// Alternative: Direct file serving endpoint (for viewing, not downloading)
app.get('/api/view-file/:filename', (req, res) => {
    try {
        let filename = decodeURIComponent(req.params.filename);
        
        if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            return res.status(400).json({ error: 'Invalid filename' });
        }

        const filePath = path.join(uploadsDir, filename);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
        
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

        fileStream.on('error', (error) => {
            console.error('Error streaming file:', error);
            if (!res.headersSent) {
                res.status(500).json({ error: 'Error reading file' });
            }
        });
    } catch (error) {
        console.error('View file error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to view file' });
        }
    }
});

app.listen(PORT, () => {
    console.log('═══════════════════════════════════════════════════════');
    console.log('🚀 Backend server running!');
    console.log(`📍 Server URL: http://localhost:${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📍 Upload endpoint: http://localhost:${PORT}/api/upload`);
    console.log(`📍 Download endpoint: http://localhost:${PORT}/api/download`);
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ Server is ready to accept connections');
    console.log('✅ CORS is enabled for all origins');
    console.log('═══════════════════════════════════════════════════════');
});