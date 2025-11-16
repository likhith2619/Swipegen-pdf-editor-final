@echo off
echo ========================================
echo Starting PDF Editor Backend Server...
echo ========================================
echo.
cd /d "%~dp0Swipegen-pdf-editor-main\backend"
if errorlevel 1 (
    echo ERROR: Could not navigate to backend folder!
    echo Please make sure the folder structure is correct.
    pause
    exit /b 1
)
echo Current directory: %CD%
echo.
if exist "server.js" (
    echo Found server.js, starting server...
    echo.
    node server.js
) else (
    echo ERROR: server.js not found!
    echo Current directory: %CD%
    echo.
    echo Please check the file path.
    pause
    exit /b 1
)
pause

