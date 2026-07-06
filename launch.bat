@echo off
setlocal enabledelayedexpansion
title Touyube Launcher

echo === Touyube Launcher ===
echo.

REM 1. Check for packaged app first (NSIS installer)
if exist "dist\Touyube Setup *.exe" (
    echo [INFO] Packaged installer found. Run it manually to install.
)

REM 2. Check for unpacked Windows build
if exist "dist\win-unpacked\Touyube.exe" (
    echo [OK] Launching packaged app...
    start "" "dist\win-unpacked\Touyube.exe"
    exit /b
)

REM 3. Check yt-dlp binary
if not exist "bin\yt-dlp\win\yt-dlp.exe" (
    echo [WARN] yt-dlp.exe not found in bin\yt-dlp\win\
    echo        Run: bash bin\download-binaries.sh  (Git Bash)
    echo        Or download from: https://github.com/yt-dlp/yt-dlp/releases
    echo.
)

REM 4. Install deps if needed
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)

REM 5. Launch dev mode
echo [OK] Launching in development mode...
echo.
call npm run dev
if errorlevel 1 (
    echo [ERROR] Failed to launch app
    pause
    exit /b 1
)