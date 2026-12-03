@echo off
title Jewels of Mehran - 1-Click Windows PC Application (.EXE) Builder
color 0B
echo ====================================================================
echo   JEWELS OF MEHRAN - AUTOMATIC WINDOWS .EXE BUILDER (NO ENV HASSLE)
echo ====================================================================
echo.

REM Auto-find Node.js even if Windows PATH environment variable has issues
where node >nul 2>nul
if %errorlevel% neq 0 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%APPDATA%\npm;%PATH%"
        echo [AUTO-FIX] Found Node.js in C:\Program Files\nodejs automatically!
    ) else if exist "C:\Program Files (x86)\nodejs\node.exe" (
        set "PATH=C:\Program Files (x86)\nodejs;%APPDATA%\npm;%PATH%"
        echo [AUTO-FIX] Found Node.js in C:\Program Files (x86)\nodejs automatically!
    ) else (
        color 0C
        echo [ERROR] Node.js is not installed yet.
        echo Please install Node.js LTS from https://nodejs.org (just click Next -> Install)
        echo and then double-click MAKE_WINDOWS_EXE.bat again!
        pause
        exit /b 1
    )
)

echo [1/2] Installing Electron packager packages...
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] npm install failed. Check your internet connection for first-time setup.
    pause
    exit /b 1
)

echo.
echo [2/2] Building Standalone 100%% Offline Windows PC .EXE...
call npm run build:exe
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] EXE build failed.
    pause
    exit /b 1
)

color 0A
echo.
echo ====================================================================
echo   SUCCESS! YOUR OFFLINE WINDOWS PC GAME (.EXE) IS READY!
echo   Folder: %CD%\dist_windows_exe
echo ====================================================================
explorer "%CD%\dist_windows_exe"
pause
