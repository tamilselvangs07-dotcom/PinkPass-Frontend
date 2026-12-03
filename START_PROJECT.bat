@echo off
title PinkPass Digital Outpass System Launcher
echo ========================================================
echo   Launching PinkPass Digital Outpass System
echo ========================================================
echo.
echo Starting Mock Backend Server on Port 8080...
start "PinkPass Backend" cmd /k "node mock-backend.js"
timeout /t 2 /nobreak >nul
echo Starting Frontend Web App on Port 5174...
cd frontend
start "PinkPass Frontend" cmd /k "npm run dev"
echo.
echo Servers started successfully!
echo Open http://localhost:5174 in your browser.
pause
