@echo off
echo ========================================
echo Starting PDF Editor Backend Server...
echo ========================================
echo.
cd /d "%~dp0"
echo Current directory: %CD%
echo.
echo Checking if server.js exists...
if exist "server.js" (
    echo Found server.js, starting server...
    echo.
    node server.js
) else (
    echo ERROR: server.js not found in current directory!
    echo Current directory: %CD%
    echo.
    echo Please make sure you're running this from the backend folder.
    pause
    exit /b 1
)
pause

