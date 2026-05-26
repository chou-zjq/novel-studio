@echo off
chcp 65001 >nul
title 停止 Novel Studio

echo.
echo   ╔══════════════════════════════════════╗
echo   ║       正在停止 Novel Studio...   ║
echo   ╚══════════════════════════════════════╝
echo.

:: 精确端口停止
set PORTS=3000 51214 51213 51215
for %%p in (%PORTS%) do (
    for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :%%p ^| findstr LISTENING') do (
        taskkill /F /PID %%a 2>nul && echo   已停止端口 %%p 上的进程 (PID: %%a)
    )
)

echo.
echo   Novel Studio 已停止。
echo.
timeout /t 2 >nul
