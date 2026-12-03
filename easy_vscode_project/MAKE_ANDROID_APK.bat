@echo off
setlocal enabledelayedexpansion
title Jewels of Mehran - Automatic Android APK Builder (Auto Environment Fix)
color 0E
echo ========================================================================
echo   JEWELS OF MEHRAN - ANDROID 5.0 TO ANDROID 17+ APK AUTO-BUILDER
echo   (Automatically detects Node, JAVA_HOME & ANDROID_HOME for you!)
echo ========================================================================
echo.

REM 1. Auto-detect Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%APPDATA%\npm;%PATH%"
    )
)

REM 2. Auto-detect JAVA_HOME (Uses Android Studio built-in JBR automatically!)
if not exist "%JAVA_HOME%\bin\java.exe" (
    if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" (
        set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
        echo [AUTO-ENV] Found JAVA_HOME inside Android Studio JBR automatically!
    ) else if exist "C:\Program Files\Android\Android Studio\jre\bin\java.exe" (
        set "JAVA_HOME=C:\Program Files\Android\Android Studio\jre"
        echo [AUTO-ENV] Found JAVA_HOME inside Android Studio JRE automatically!
    )
)
if exist "%JAVA_HOME%\bin\java.exe" (
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)

REM 3. Auto-detect ANDROID_HOME / ANDROID_SDK_ROOT
if not exist "%ANDROID_HOME%\platform-tools" (
    if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools" (
        set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
        set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk"
        echo [AUTO-ENV] Found ANDROID_HOME in LocalAppData\Android\Sdk automatically!
    ) else if exist "C:\Android\Sdk\platform-tools" (
        set "ANDROID_HOME=C:\Android\Sdk"
        set "ANDROID_SDK_ROOT=C:\Android\Sdk"
        echo [AUTO-ENV] Found ANDROID_HOME in C:\Android\Sdk automatically!
    )
)

echo [1/4] Installing Capacitor JS tools...
call npm install

if not exist "android" (
    echo [2/4] Creating Android project folder...
    call npx cap add android
)

echo [3/4] Syncing latest HTML5 + JS game files & setting minSdkVersion 21 (Android 5.0)...
call npx cap sync android

REM Ensure minSdkVersion = 21 (Android 5.0 Lollipop) & targetSdkVersion = 36 (Android 17+)
if exist "android\variables.gradle" (
    powershell -Command "(Get-Content 'android\variables.gradle') -replace 'minSdkVersion = \d+', 'minSdkVersion = 21' -replace 'targetSdkVersion = \d+', 'targetSdkVersion = 36' -replace 'compileSdkVersion = \d+', 'compileSdkVersion = 36' | Set-Content 'android\variables.gradle'"
)

echo [4/4] Building Offline APK...
if exist "android\gradlew.bat" (
    pushd android
    call gradlew.bat assembleDebug
    popd
)

if exist "android\app\build\outputs\apk\debug\app-debug.apk" (
    color 0A
    echo.
    echo ========================================================================
    echo   MUBARAK HO! YOUR ANDROID APK IS READY!
    echo   APK Path: %CD%\android\app\build\outputs\apk\debug\app-debug.apk
    echo ========================================================================
    explorer "%CD%\android\app\build\outputs\apk\debug"
) else (
    echo.
    echo Opening project in Android Studio (Build -> Build Bundle(s) / APK(s) -> Build APK)...
    call npx cap open android
)
pause
