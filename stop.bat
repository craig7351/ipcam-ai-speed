@echo off
echo [INFO] Stopping Matrix Traffic Surveillance System...

:: Find PID listening on port 5173 (Vite default)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173"') do (
    set PID=%%a
)

if "%PID%"=="" (
    echo [WARN] No server found running on port 5173.
) else (
    echo [INFO] Killing process with PID: %PID%
    taskkill /F /PID %PID%
    echo [SUCCESS] Server stopped successfully.
)

timeout /t 3
exit

