# Touyube Windows Setup Script
# Run as Administrator: powershell -ExecutionPolicy Bypass -File setup-windows.ps1
param(
    [string]$AppPath = ""
)

$AppName = "Touyube"

Write-Host "=== $AppName Windows Setup ===" -ForegroundColor Cyan

# Find the executable
if (-not $AppPath) {
    $paths = @(
        ".\dist\win-unpacked\$AppName.exe",
        ".\dist\$AppName Setup *.exe",
        "$env:LOCALAPPDATA\Programs\$AppName\$AppName.exe"
    )
    foreach ($p in $paths) {
        $resolved = Resolve-Path $p -ErrorAction SilentlyContinue
        if ($resolved) { $AppPath = $resolved.Path; break }
    }
}

if (-not $AppPath) {
    Write-Host "App not found. Build first: npm run package:win" -ForegroundColor Yellow
    Write-Host "Or provide path: .\setup-windows.ps1 -AppPath C:\path\Touyube.exe" -ForegroundColor Yellow
    exit 1
}

# Create Start Menu shortcut
$startMenu = [Environment]::GetFolderPath("Programs")
$shortcutPath = "$startMenu\$AppName.lnk"

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $AppPath
$shortcut.WorkingDirectory = Split-Path $AppPath
$shortcut.Description = "YouTube video and audio downloader"
$shortcut.Save()

Write-Host "✓ Start Menu shortcut created: $shortcutPath" -ForegroundColor Green

# Create Desktop shortcut
$desktop = [Environment]::GetFolderPath("Desktop")
$desktopShortcut = "$desktop\$AppName.lnk"
$shortcut = $shell.CreateShortcut($desktopShortcut)
$shortcut.TargetPath = $AppPath
$shortcut.WorkingDirectory = Split-Path $AppPath
$shortcut.Description = "YouTube video and audio downloader"
$shortcut.Save()

Write-Host "✓ Desktop shortcut created: $desktopShortcut" -ForegroundColor Green

Write-Host ""
Write-Host "=== Setup complete! ===" -ForegroundColor Cyan
Write-Host "Launch $AppName from Start Menu or Desktop." -ForegroundColor Green