#!/usr/bin/env bash
set -euo pipefail

echo "==> Downloading yt-dlp and FFmpeg binaries for development..."

PLATFORM="$(uname -s)"
ARCH="$(uname -m)"

case "$PLATFORM" in
  Linux)
    OS="linux"
    YT_DLP="yt-dlp_linux"
    FFMPEG_DIR="linux64"
    ;;
  Darwin)
    OS="mac"
    YT_DLP="yt-dlp_macos"
    FFMPEG_DIR="macos"
    echo "WARNING: macOS FFmpeg needs manual download from https://evermeet.cx/ffmpeg/"
    mkdir -p "bin/ffmpeg/macos"
    echo "Place ffmpeg binary in bin/ffmpeg/macos/ffmpeg"
    ;;
  MINGW*|MSYS*|CYGWIN*)
    OS="win"
    YT_DLP="yt-dlp.exe"
    FFMPEG_DIR="win64"
    ;;
  *)
    echo "Unknown platform: $PLATFORM"
    exit 1
    ;;
esac

mkdir -p "bin/yt-dlp/$OS"
mkdir -p "bin/ffmpeg/$OS"

# yt-dlp
if [ "$OS" != "mac" ]; then
  YT_DLP_URL="https://github.com/yt-dlp/yt-dlp/releases/latest/download/$YT_DLP"
  echo "Downloading yt-dlp from $YT_DLP_URL ..."
  curl -L -o "bin/yt-dlp/$OS/yt-dlp" "$YT_DLP_URL" || curl -L -o "bin/yt-dlp/$OS/yt-dlp" "$YT_DLP_URL"
  chmod +x "bin/yt-dlp/$OS/yt-dlp"
  echo "yt-dlp downloaded to bin/yt-dlp/$OS/yt-dlp"
fi

# FFmpeg (Linux/Windows only, Mac needs manual download)
if [ "$OS" != "mac" ]; then
  if [ "$OS" = "linux" ]; then
    FFMPEG_URL="https://github.com/yt-dlp/FFmpeg-Builds/releases/latest/download/ffmpeg-master-latest-linux64-gpl.tar.xz"
    echo "Downloading FFmpeg from $FFMPEG_URL ..."
    curl -L -o /tmp/ffmpeg.tar.xz "$FFMPEG_URL"
    tar -xf /tmp/ffmpeg.tar.xz -C /tmp/
    cp /tmp/ffmpeg-master-latest-linux64-gpl/bin/ffmpeg "bin/ffmpeg/$OS/ffmpeg"
    cp /tmp/ffmpeg-master-latest-linux64-gpl/bin/ffprobe "bin/ffmpeg/$OS/ffprobe" || true
    chmod +x "bin/ffmpeg/$OS/ffmpeg"
    rm -rf /tmp/ffmpeg.tar.xz /tmp/ffmpeg-master-latest-linux64-gpl
  elif [ "$OS" = "win" ]; then
    FFMPEG_URL="https://github.com/yt-dlp/FFmpeg-Builds/releases/latest/download/ffmpeg-master-latest-win64-gpl.zip"
    echo "Downloading FFmpeg from $FFMPEG_URL ..."
    curl -L -o /tmp/ffmpeg.zip "$FFMPEG_URL"
    unzip -o /tmp/ffmpeg.zip -d /tmp/
    cp "/tmp/ffmpeg-master-latest-win64-gpl/bin/ffmpeg.exe" "bin/ffmpeg/$OS/ffmpeg.exe"
    cp "/tmp/ffmpeg-master-latest-win64-gpl/bin/ffprobe.exe" "bin/ffmpeg/$OS/ffprobe.exe" || true
    rm -rf /tmp/ffmpeg.zip "/tmp/ffmpeg-master-latest-win64-gpl"
  fi
  echo "FFmpeg downloaded to bin/ffmpeg/$OS/ffmpeg"
fi

echo "==> Done! Binaries are ready in bin/"
echo "    - yt-dlp: bin/yt-dlp/$OS/"
echo "    - ffmpeg: bin/ffmpeg/$OS/"
