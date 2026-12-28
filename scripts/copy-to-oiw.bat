@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
if "%~1"=="" (
    echo Usage: copy-to-oiw.bat "D:\Projects"
    exit /b 1
)
node "%~dp0copy-to-oiw.cjs" "%~1" --confirm
exit /b %ERRORLEVEL%
