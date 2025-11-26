@echo off
echo [INFO] Starting Matrix Traffic Surveillance System...
cd /d "%~dp0"

:: Check if node_modules exists, if not, install dependencies
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
)

:: Start Vite server in a new window
start "Matrix CCTV Server" npm run dev

echo [SUCCESS] Server is running!
echo [INFO] Please open http://localhost:5173 in your browser.
timeout /t 5
exit

