@echo off
chcp 65001 >nul
start "" "%~dp0frontend\index.html"
exit /b 0
