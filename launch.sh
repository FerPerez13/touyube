#!/usr/bin/env bash
set -uo pipefail

APP_NAME="Touyube"
DIR="$(cd "$(dirname "$0")" && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}═══ $APP_NAME Launcher ═══${NC}"

# 1. Prefer packaged AppImage
shopt -s nullglob
APPIMAGES=("$DIR"/dist/Touyube*.AppImage)
if [ ${#APPIMAGES[@]} -gt 0 ]; then
  echo -e "${GREEN}→ Launching packaged AppImage: $(basename "${APPIMAGES[0]}")${NC}"
  chmod +x "${APPIMAGES[0]}"
  exec "${APPIMAGES[0]}"
fi
shopt -u nullglob

# 2. Check yt-dlp binary
if [ ! -f "$DIR/bin/yt-dlp/linux/yt-dlp" ]; then
  echo -e "${YELLOW}⚠ yt-dlp not found in bin/. Run: bash bin/download-binaries.sh${NC}"
fi

# 3. Install dependencies if missing
if [ ! -d "$DIR/node_modules" ]; then
  echo -e "${YELLOW}📦 Installing dependencies...${NC}"
  npm install
fi

# 4. Download Electron binary if missing
ELECTRON_DIR="$DIR/node_modules/electron"
ELECTRON_BIN="$ELECTRON_DIR/dist/electron"
if [ ! -x "$ELECTRON_BIN" ]; then
  echo -e "${YELLOW}📥 Electron binary not found. Downloading...${NC}"
  VERSION=$(node -p "require('$ELECTRON_DIR/package.json').version")
  ARCH="x64"
  case "$(uname -m)" in aarch64|arm64) ARCH="arm64" ;; esac
  URL="https://github.com/electron/electron/releases/download/v${VERSION}/electron-v${VERSION}-linux-${ARCH}.zip"
  TMPZIP="/tmp/electron-v${VERSION}.zip"
  curl -fL -o "$TMPZIP" "$URL"
  rm -rf "$ELECTRON_DIR/dist"
  unzip -qo "$TMPZIP" -d "$ELECTRON_DIR/dist"
  echo -n "electron" > "$ELECTRON_DIR/path.txt"
  echo "v${VERSION}" > "$ELECTRON_DIR/dist/version"
  echo -e "${GREEN}✓ Electron v${VERSION} downloaded${NC}"
fi

# 5. Launch
echo -e "${GREEN}→ Launching in development mode...${NC}"
echo ""
exec npm run dev