import { useState, useCallback, useEffect } from 'react'
import { Sun, Moon, Music } from 'lucide-react'
import SearchBar from './components/SearchBar'
import SearchResults from './components/SearchResults'
import VideoCard from './components/VideoCard'
import VideoPreview from './components/VideoPreview'
import FormatSelector, { buildFormatOptions } from './components/FormatSelector'
import DownloadButton from './components/DownloadButton'
import DownloadQueue from './components/DownloadQueue'
import { useTheme } from './hooks/useTheme'
import { useSearch } from './hooks/useSearch'
import { useDownload } from './hooks/useDownload'
import type { VideoResult, FormatInfo, VideoInfo } from '../preload/index'

type View = 'empty' | 'results' | 'detail'

export default function App() {
  const { theme, toggle } = useTheme()
  const search = useSearch()
  const { downloads, startDownload, cancelDownload, removeItem } = useDownload()
  const [selectedVideo, setSelectedVideo] = useState<VideoResult | null>(null)
  const [view, setView] = useState<View>('empty')
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null)
  const [formats, setFormats] = useState<ReturnType<typeof buildFormatOptions>>([])
  const [selectedFormat, setSelectedFormat] = useState('')
  const [isAudio, setIsAudio] = useState(false)
  const [loadingFormat, setLoadingFormat] = useState(false)
  const [showQueue, setShowQueue] = useState(false)
  const [activeDownloads, setActiveDownloads] = useState(false)

  useEffect(() => {
    setActiveDownloads(downloads.some(d => d.status === 'downloading'))
  }, [downloads])

  const handleSelectVideo = useCallback(async (video: VideoResult) => {
    setSelectedVideo(video)
    setView('detail')
    setLoadingFormat(true)

    const url = `https://youtube.com/watch?v=${video.videoId}`
    try {
      const info = await window.api.getVideoInfo(url)
      setVideoInfo(info)
      const opts = buildFormatOptions(info.formats)
      setFormats(opts)
      if (opts.length > 0) {
        setSelectedFormat(opts[0].format_id)
        setIsAudio(opts[0].type === 'audio')
      }
    } catch {
      setFormats(buildFormatOptions([]))
      setSelectedFormat('best')
      setIsAudio(false)
    } finally {
      setLoadingFormat(false)
    }
  }, [])

  const handleFormatChange = useCallback((formatId: string) => {
    setSelectedFormat(formatId)
    const f = formats.find(f => f.format_id === formatId)
    setIsAudio(f?.type === 'audio' || false)
  }, [formats])

  const handleDownload = useCallback(async () => {
    if (!selectedVideo || !selectedFormat) return

    const url = `https://youtube.com/watch?v=${selectedVideo.videoId}`
    const isAudioFormat = formats.find(f => f.format_id === selectedFormat)?.type === 'audio'

    await startDownload(url, selectedFormat, selectedVideo.title, {
      embedThumbnail: isAudioFormat,
      extractAudio: isAudioFormat,
      audioFormat: 'mp3'
    })

    setShowQueue(true)
  }, [selectedVideo, selectedFormat, formats, startDownload])

  const handleInputSubmit = useCallback((q?: string) => {
    const query = (q || search.query).trim()
    if (!query) return

    const urlMatch = query.match(
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=)?([\w-]{11})/
    )

    if (urlMatch) {
      const videoId = urlMatch[1]
      handleSelectVideo({
        title: query,
        videoId,
        author: '',
        authorId: '',
        authorUrl: '',
        videoThumbnails: [],
        description: '',
        viewCount: 0,
        published: 0,
        publishedText: '',
        lengthSeconds: 0,
        liveNow: false
      })
    } else {
      search.handleSubmit(q)
      setView('results')
    }
  }, [search, handleSelectVideo])

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center">
            <Music size={16} className="text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight">
            Touyube
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {activeDownloads && (
            <button
              onClick={() => setShowQueue(!showQueue)}
              className="relative px-2.5 py-1.5 text-xs bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-400 hover:text-neutral-200 transition-colors"
            >
              Descargas ({downloads.filter(d => d.status === 'downloading').length})
            </button>
          )}
          <button
            onClick={toggle}
            className="p-2 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 flex flex-col gap-3 overflow-hidden min-h-0">

        {/* Search - always visible */}
        <div className="px-5 pt-3 shrink-0">
          <SearchBar
            query={search.query}
            setQuery={search.setQuery}
            suggestions={search.suggestions}
            searching={search.searching}
            onSubmit={handleInputSubmit}
            inputRef={search.inputRef}
          />
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto px-5 pb-3 min-h-0">
          <div className="max-w-4xl mx-auto space-y-4">

            {/* Search results */}
            {view === 'results' && (
              <SearchResults
                results={search.results}
                searching={search.searching}
                onSelect={handleSelectVideo}
              />
            )}

            {/* Empty state */}
            {view === 'empty' && !selectedVideo && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Music size={48} className="text-neutral-800 mb-4" />
                <h2 className="text-lg font-medium text-neutral-500 mb-1">Busca o pega una URL</h2>
                <p className="text-sm text-neutral-700 max-w-md">
                  Busca videos por término, o pega la URL de un video o playlist de YouTube para descargar
                </p>
              </div>
            )}

            {/* Video detail view (selected video) */}
            {selectedVideo && (
              <div className="space-y-3">
                {/* <div className="flex items-center gap-2 mb-1">
                  <button
                    onClick={() => { setView('results'); setSelectedVideo(null); setVideoInfo(null) }}
                    className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    ← Volver a resultados
                  </button>
                </div> */}

                {/* Video preview */}
                <VideoPreview
                  videoId={selectedVideo.videoId}
                  title={selectedVideo.title}
                />

                {/* Info + Format + Download */}
                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-4 space-y-3">
                  <h2 className="text-base font-semibold leading-tight text-neutral-100">
                    {selectedVideo.title}
                  </h2>
                  <p className="text-sm text-neutral-500">{selectedVideo.author}</p>

                  {loadingFormat ? (
                    <div className="flex items-center gap-2 text-sm text-neutral-500 py-2">
                      <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                      Cargando formatos...
                    </div>
                  ) : (
                    <>
                      <FormatSelector
                        formats={formats}
                        selected={selectedFormat}
                        onSelect={handleFormatChange}
                      />
                      <DownloadButton
                        formatId={selectedFormat}
                        isAudio={isAudio}
                        downloading={!!downloads.find(d => d.url.includes(selectedVideo.videoId) && d.status === 'downloading')}
                        onDownload={handleDownload}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Download queue panel (collapsible) */}
        {showQueue && downloads.length > 0 && (
          <div className="border-t border-neutral-800 px-5 py-3 bg-neutral-950/95 shrink-0 max-h-60 overflow-y-auto">
            <DownloadQueue
              downloads={downloads}
              onCancel={cancelDownload}
              onRemove={removeItem}
            />
          </div>
        )}
      </div>
    </div>
  )
}