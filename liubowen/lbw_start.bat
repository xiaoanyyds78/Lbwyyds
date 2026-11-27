@echo off
chcp 65001 >nul
REM 姓名：柳博文 | 学号：24002120602 |
REM 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动后端服务，启动后访问 http://localhost:8602
setlocal
cd /d "%~dp0backend"

echo [lbw] 正在启动后端服务：http://localhost:8602
call npm start
set "lbwExitCode=%errorlevel%"

echo.
if not "%lbwExitCode%"=="0" echo [lbw] 启动失败，错误码：%lbwExitCode%
pause
endlocal
