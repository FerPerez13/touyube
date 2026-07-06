import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import { getFormats, getStreamUrl } from './yt-dlp'
import { searchSuggestions, searchVideos, getVideoInfo, getVideoStreamUrls } from './invidious'
import { DownloadManager } from './download-queue'

let mainWindow: BrowserWindow | null = null
const manager = new DownloadManager(3)

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Touyube',
    backgroundColor: '#171717',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('search:suggestions', async (_e, query: string) => {
  return searchSuggestions(query)
})

ipcMain.handle('search:videos', async (_e, query: string, page?: number) => {
  return searchVideos(query, page)
})

ipcMain.handle('get:video-info', async (_e, url: string) => {
  return getFormats(url)
})

ipcMain.handle('get:video-streams', async (_e, videoId: string) => {
  return getVideoStreamUrls(videoId)
})

ipcMain.handle('download:start', async (_e, opts) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  manager.add(id, opts, (progress) => {
    mainWindow?.webContents.send('download:progress', { id, ...progress })
  }, (result) => {
    mainWindow?.webContents.send('download:complete', { id, ...result })
  }, (error) => {
    mainWindow?.webContents.send('download:error', { id, error })
  })
  return id
})

ipcMain.handle('get:stream-url', async (_e, url: string) => {
  return getStreamUrl(url)
})

ipcMain.handle('download:cancel', async (_e, id: string) => {
  manager.cancel(id)
})

ipcMain.handle('show:item-in-folder', async (_e, filePath: string) => {
  shell.showItemInFolder(filePath)
})