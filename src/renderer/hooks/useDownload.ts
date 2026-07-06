import { useState, useEffect, useCallback } from 'react'
import type { DownloadProgress, DownloadComplete } from '../../preload/index'

export interface DownloadItem {
  id: string
  title: string
  url: string
  formatId: string
  progress: {
    percent: number
    speed: number
    eta: number
    downloaded: number
    total: number
  }
  status: 'downloading' | 'completed' | 'cancelled' | 'error'
  outputPath?: string
  filename?: string
  error?: string
}

export function useDownload() {
  const [downloads, setDownloads] = useState<DownloadItem[]>([])

  useEffect(() => {
    const unsubProgress = window.api.onProgress((data: DownloadProgress) => {
      setDownloads(prev =>
        prev.map(d =>
          d.id === data.id
            ? {
                ...d,
                progress: {
                  percent: data.percent,
                  speed: data.speed,
                  eta: data.eta,
                  downloaded: data.downloaded,
                  total: data.total
                },
                status: 'downloading' as const
              }
            : d
        )
      )
    })

    const unsubComplete = window.api.onComplete((data: DownloadComplete) => {
      setDownloads(prev =>
        prev.map(d =>
          d.id === data.id
            ? { ...d, status: 'completed' as const, outputPath: data.outputPath, filename: data.filename }
            : d
        )
      )
    })

    const unsubError = window.api.onError((data: { id: string; error: string }) => {
      setDownloads(prev =>
        prev.map(d =>
          d.id === data.id ? { ...d, status: 'error' as const, error: data.error } : d
        )
      )
    })

    return () => {
      unsubProgress()
      unsubComplete()
      unsubError()
    }
  }, [])

  const startDownload = useCallback(
    async (url: string, formatId: string, title: string, opts?: {
      embedThumbnail?: boolean
      extractAudio?: boolean
      audioFormat?: string
    }) => {
      const id = await window.api.startDownload({
        url,
        formatId,
        outputPath: '',
        embedThumbnail: opts?.embedThumbnail,
        extractAudio: opts?.extractAudio,
        audioFormat: opts?.audioFormat
      })

      const newItem: DownloadItem = {
        id,
        title,
        url,
        formatId,
        progress: { percent: 0, speed: 0, eta: 0, downloaded: 0, total: 0 },
        status: 'downloading'
      }

      setDownloads(prev => [...prev, newItem])
      return id
    },
    []
  )

  const cancelDownload = useCallback(async (id: string) => {
    await window.api.cancelDownload(id)
    setDownloads(prev =>
      prev.map(d => (d.id === id ? { ...d, status: 'cancelled' as const } : d))
    )
  }, [])

  const clearCompleted = useCallback(() => {
    setDownloads(prev => prev.filter(d => d.status === 'downloading'))
  }, [])

  const removeItem = useCallback((id: string) => {
    setDownloads(prev => prev.filter(d => d.id !== id))
  }, [])

  return { downloads, startDownload, cancelDownload, clearCompleted, removeItem }
}