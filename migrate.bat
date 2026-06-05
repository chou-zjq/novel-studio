@echo off
cd /d "%~dp0"

echo ========================================
echo   AI Novel Studio - Volume Migration
echo ========================================
echo.

echo [1/3] Pushing Prisma Schema...
call npx prisma db push --accept-data-loss
if %errorlevel% neq 0 (
    echo ERROR: Schema push failed.
    echo Make sure "npm run dev" is running in another terminal.
    pause
    exit /b 1
)

echo.
echo [2/3] Running data migration...
call npx tsx scripts/migrate-volumes.ts
if %errorlevel% neq 0 (
    echo ERROR: Migration failed.
    pause
    exit /b 1
)

echo.
echo [3/3] Finalizing schema (volumeId required)...
call npx tsx scripts/finalize-volume-schema.ts
if %errorlevel% neq 0 (
    echo ERROR: Final push failed.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Migration complete! Open:
echo   http://localhost:3000
echo ========================================
pause
