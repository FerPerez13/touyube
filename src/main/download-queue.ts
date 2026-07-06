import { startDownload } from './yt-dlp'
import { getDownloadsPath } from './paths'
import { join, parse } from 'path'

interface QueueItem {
  id: string
  opts: {
    url: string
    formatId: string
    embedThumbnail?: boolean
    extractAudio?: boolean
    audioFormat?: string
  }
  onProgress: (data: any) => void
  onComplete: (result: any) => void
  onError: (error: string) => void
  status: 'waiting' | 'downloading' | 'completed' | 'cancelled' | 'error'
}

export class DownloadManager {
  private queue: QueueItem[] = []
  private active = 0
  private maxConcurrent: number

  constructor(maxConcurrent = 3) {
    this.maxConcurrent = maxConcurrent
  }

  add(
    id: string,
    opts: {
      url: string
      formatId: string
      embedThumbnail?: boolean
      extractAudio?: boolean
      audioFormat?: string
    },
    onProgress: (data: any) => void,
    onComplete: (result: any) => void,
    onError: (error: string) => void
  ): void {
    const item: QueueItem = {
      id,
      opts,
      onProgress,
      onComplete,
      onError,
      status: 'waiting'
    }
    this.queue.push(item)
    this.processNext()
  }

  cancel(id: string): void {
    const item = this.queue.find(i => i.id === id)
    if (item) {
      item.status = 'cancelled'
      this.queue = this.queue.filter(
        i => i.id !== id || i.status === 'downloading' || i.status === 'completed'
      )
    }
  }

  private processNext(): void {
    while (this.active < this.maxConcurrent) {
      const item = this.queue.find(
        i => i.status === 'waiting'
      )
      if (!item) break
      if (item.status === 'waiting') {
        this.startItem(item)
      }
    }
  }

  private startItem(item: QueueItem): void {
    item.status = 'downloading'
    this.active++

    const downloadsPath = getDownloadsPath()
    const outputPath = join(downloadsPath, '%(title)s.%(ext)s')

    startDownload(
      item.id,
      {
        url: item.opts.url,
        formatId: item.opts.formatId,
        outputPath,
        embedThumbnail: item.opts.embedThumbnail,
        extractAudio: item.opts.extractAudio,
        audioFormat: item.opts.audioFormat
      },
      (data) => {
        item.onProgress({ ...data, title: '' })
      },
      (result) => {
        item.status = 'completed'
        this.active--
        item.onComplete(result)
        this.processNext()
      },
      (error) => {
        item.status = 'error'
        this.active--
        item.onError(error)
        this.processNext()
      }
    )
  }
}