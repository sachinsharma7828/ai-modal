@echo off
echo Killing old node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Starting Neura AI Chat (Frontend + Backend)...
echo ========================================
npm run dev
pause
