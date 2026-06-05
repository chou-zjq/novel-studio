@echo off
chcp 65001 >nul
echo ========================================
echo   AI Novel Studio — Volume 数据迁移
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] 推送 Prisma Schema（volumeId 可选）...
call npx prisma db push --accept-data-loss
if %errorlevel% neq 0 (
    echo ❌ Schema 推送失败！请确保 npm run dev 已在另一个终端运行。
    pause
    exit /b 1
)
echo ✅ Schema 推送成功
echo.

echo [2/3] 运行数据迁移（创建默认卷 + 分配章节）...
call npx tsx scripts/migrate-volumes.ts
if %errorlevel% neq 0 (
    echo ❌ 迁移失败！
    pause
    exit /b 1
)
echo ✅ 数据迁移完成
echo.

echo [3/3] 现在需要手动操作：
echo   1. 打开 prisma/schema.prisma
echo   2. 找到 Chapter 模型中的 volumeId
echo   3. 将 "volumeId  Int?" 改为 "volumeId  Int"
echo   4. 将 "volume    Volume?" 改为 "volume    Volume"
echo   5. 将 "onDelete: SetNull" 改为 "onDelete: Cascade"
echo   6. 保存后运行: npx prisma db push --accept-data-loss
echo.
echo ========================================
echo   迁移准备完成！请执行上述手动步骤。
echo ========================================
pause
