@echo off
chcp 65001 >nul
title Novel Studio

echo.
echo   ╔══════════════════════════════════════╗
echo   ║        Novel Studio 启动中...        ║
echo   ╚══════════════════════════════════════╝
echo.
echo   数据库启动中，请稍候...
echo.

cd /d "%~dp0"

:: 检查依赖是否安装
if not exist "node_modules" (
    echo   [警告] 未检测到 node_modules，正在安装依赖...
    echo.
    call npm install
    echo.
)

:: 检查 .env 文件
if not exist ".env" (
    echo   [警告] 未检测到 .env 文件，从 .env.example 复制...
    copy .env.example .env
    echo.
)

:: 启动
start "" http://localhost:3000
npm run dev

pause
