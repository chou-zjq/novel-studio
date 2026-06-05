@echo off
title Novel Studio

echo.
echo   ========================================
echo     Novel Studio - Starting...
echo   ========================================
echo.

cd /d "%~dp0"

:: Check node_modules
if not exist "node_modules" (
    echo   [WARN] node_modules not found. Installing...
    call npm install
    echo.
)

:: Check .env
if not exist ".env" (
    echo   [WARN] .env not found. Copying from .env.example...
    copy .env.example .env
    echo.
)

:: Clear Next.js cache to avoid stale Prisma client errors
echo   Clearing Next.js cache...
if exist ".next" (
    rmdir /s /q ".next"
)
echo.

:: Start
start "" http://localhost:3000
npm run dev

pause
