#!/usr/bin/env bash
# Linux desktop integration: install icon + .desktop entry
# Run after packaging: sudo bash setup-linux.sh /path/to/Touyube.AppImage
set -euo pipefail

APP_NAME="Touyube"
ICON_SRC="$(dirname "$0")/resources/icon.svg"
APPIMAGE="${1:-}"

if [ ! -f "$ICON_SRC" ]; then
  echo "Error: icon.svg not found at $ICON_SRC"
  exit 1
fi

echo "==> Installing $APP_NAME desktop integration..."

# Install icon
sudo mkdir -p /usr/share/icons/hicolor/scalable/apps
sudo cp "$ICON_SRC" "/usr/share/icons/hicolor/scalable/apps/$APP_NAME.svg"
sudo gtk-update-icon-cache /usr/share/icons/hicolor/ 2>/dev/null || true

if [ -n "$APPIMAGE" ] && [ -f "$APPIMAGE" ]; then
  # Install AppImage and desktop entry
  sudo mkdir -p /opt/$APP_NAME
  sudo cp "$APPIMAGE" "/opt/$APP_NAME/$APP_NAME.AppImage"
  sudo chmod +x "/opt/$APP_NAME/$APP_NAME.AppImage"

  cat <<DESKTOP | sudo tee "/usr/share/applications/$APP_NAME.desktop"
[Desktop Entry]
Name=$APP_NAME
Comment=YouTube video and audio downloader
Exec=/opt/$APP_NAME/$APP_NAME.AppImage
Icon=$APP_NAME
Terminal=false
Type=Application
Categories=AudioVideo;Utility;
StartupWMClass=$APP_NAME
MimeType=x-scheme-handler/youtube;x-scheme-handler/youtu.be;
DESKTOP

  sudo update-desktop-database 2>/dev/null || true
  echo "AppImage installed to /opt/$APP_NAME/"
  echo "You can now launch $APP_NAME from your app launcher."
else
  # Dev mode: just install desktop entry pointing to launcher
  LAUNCHER="$(cd "$(dirname "$0")" && pwd)/launch.sh"
  cat <<DESKTOP | sudo tee "/usr/share/applications/$APP_NAME.desktop"
[Desktop Entry]
Name=$APP_NAME (Dev)
Comment=YouTube video and audio downloader (development mode)
Exec=$LAUNCHER
Icon=$APP_NAME
Terminal=true
Type=Application
Categories=AudioVideo;Utility;
StartupWMClass=$APP_NAME
DESKTOP

  sudo update-desktop-database 2>/dev/null || true
  echo "Development desktop entry installed."
  echo "Launch from app menu (shows terminal for dev output)."
fi

echo "==> Done!"