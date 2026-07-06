import { join } from 'path'
import { app } from 'electron'
import { existsSync, mkdirSync } from 'fs'
import { homedir } from 'os'

export function getDownloadsPath(): string {
  const path = join(homedir(), 'Downloads', 'Touyube')
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true })
  }
  return path
}

const platformDir = process.platform === 'win32' ? 'win'
  : process.platform === 'darwin' ? 'mac' : 'linux'

export function resolveYtDlpPath(): string {
  const is = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
  if (app.isPackaged) {
    return join(process.resourcesPath, 'yt-dlp', is)
  }
  const devPath = join(app.getAppPath(), 'bin', 'yt-dlp', platformDir, is)
  if (existsSync(devPath)) return devPath
  return is
}

export function resolveFfmpegPath(): string {
  const is = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'
  if (app.isPackaged) {
    return join(process.resourcesPath, 'ffmpeg', is)
  }
  const devPath = join(app.getAppPath(), 'bin', 'ffmpeg', platformDir, is)
  if (existsSync(devPath)) return devPath
  return is
}