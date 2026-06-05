@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo   ╔══════════════════════════════════╗
echo   ║   AI Novel Studio 一键迁移      ║
echo   ║   Volume 模型 + 数据迁移        ║
echo   ╚══════════════════════════════════╝
echo.

echo [1/3] 推送 Prisma Schema...
call npx prisma db push --accept-data-loss
if %errorlevel% neq 0 (
    echo.
    echo ❌ 推送失败！请确保 npm run dev 已在另一个终端窗口运行。
    echo    先运行: npm run dev
    echo    然后再双击本脚本。
    pause
    exit /b 1
)

echo.
echo [2/3] 运行数据迁移（创建默认卷 + 分配章节）...
call npx tsx scripts/migrate-volumes.ts
if %errorlevel% neq 0 (
    echo ❌ 迁移失败！
    pause
    exit /b 1
)

echo.
echo [3/3] 锁定 volumeId 为必填 + 最终推送...
call npx tsx scripts/finalize-volume-schema.ts
if %errorlevel% neq 0 (
    echo ❌ 最终推送失败！
    pause
    exit /b 1
)

echo.
echo ╔══════════════════════════════════╗
echo ║  🎉 迁移全部完成！              ║
echo ║                                ║
echo ║  访问 http://localhost:3000    ║
echo ║  进入小说 → 大纲 → 查看效果    ║
echo ╚══════════════════════════════════╝
echo.
pause
