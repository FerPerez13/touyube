import { contextBridge, ipcRenderer } from 'electron'

export interface VideoResult {
  title: string
  videoId: string
  author: string
  authorId: string
  authorUrl: string
  videoThumbnails: { quality: string; url: string; width: number; height: number }[]
  description: string
  viewCount: number
  published: number
  publishedText: string
  lengthSeconds: number
  liveNow: boolean
}

export interface FormatInfo {
  format_id: string
  ext: string
  resolution: string | null
  height: number | null
  fps: number | null
  vcodec: string
  acodec: string
  filesize: number | null
  filesize_approx: number | null
  format_note: string | null
  tbr: number | null
  vbr: number | null
  abr: number | null
  container: string | null
  protocol: string | null
}

export interface VideoInfo {
  title: string
  duration: number
  formats: FormatInfo[]
  thumbnails: { url: string; width: number; height: number }[]
  uploader: string
  webpage_url: string
}

export interface VideoStreamUrls {
  hlsUrl: string | null
  dashUrl: string | null
  directUrls: { url: string; container: string; quality: string }[]
}

export interface DownloadProgress {
  id: string
  percent: number
  speed: number
  eta: number
  downloaded: number
  total: number
  title: string
}

export interface DownloadComplete {
  id: string
  outputPath: string
  filename: string
  title: string
}

const api = {
  searchSuggestions: (query: string): Promise<string[]> =>
    ipcRenderer.invoke('search:suggestions', query),

  searchVideos: (query: string, page?: number): Promise<VideoResult[]> =>
    ipcRenderer.invoke('search:videos', query, page),

  getVideoInfo: (url: string): Promise<VideoInfo> =>
    ipcRenderer.invoke('get:video-info', url),

  getVideoStreamUrls: (videoId: string): Promise<VideoStreamUrls> =>
    ipcRenderer.invoke('get:video-streams', videoId),

  getStreamUrl: (url: string): Promise<string | null> =>
    ipcRenderer.invoke('get:stream-url', url),

  startDownload: (opts: {
    url: string
    formatId: string
    outputPath: string
    embedThumbnail?: boolean
    extractAudio?: boolean
    audioFormat?: string
  }): Promise<string> =>
    ipcRenderer.invoke('download:start', opts),

  cancelDownload: (id: string): Promise<void> =>
    ipcRenderer.invoke('download:cancel', id),

  onProgress: (cb: (data: DownloadProgress) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: DownloadProgress) => cb(data)
    ipcRenderer.on('download:progress', listener)
    return () => ipcRenderer.removeListener('download:progress', listener)
  },

  onComplete: (cb: (data: DownloadComplete) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: DownloadComplete) => cb(data)
    ipcRenderer.on('download:complete', listener)
    return () => ipcRenderer.removeListener('download:complete', listener)
  },

  onError: (cb: (data: { id: string; error: string }) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: { id: string; error: string }) => cb(data)
    ipcRenderer.on('download:error', listener)
    return () => ipcRenderer.removeListener('download:error', listener)
  },

  showItemInFolder: (path: string): Promise<void> =>
    ipcRenderer.invoke('show:item-in-folder', path),

  getPlatform: (): string => process.platform,
}

contextBridge.exposeInMainWorld('api', api)

export type TouyubeAPI = typeof api