@echo off
chcp 65001 >nul
cd /d "%~dp0"

REM Use the installed Python 3.11 that already has the libraries
set "PY=%LocalAppData%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"

"%PY%" -c "import flask, cv2, ultralytics" || (
    echo Libraries not found for: %PY%
    pause
    exit /b 1
)

start "" cmd /c "timeout /t 10 /nobreak >nul & start http://localhost:8080/Gproj.html"
"%PY%" flask_sign_server.py
pause
