import { useState, useEffect, useRef } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize, Loader2 } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  videoId: string | null
  title: string
}

export default function VideoPreview({ videoId, title }: Props) {
  const [streamUrl, setStreamUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!videoId) {
      setStreamUrl(null)
      setError(false)
      setPlaying(false)
      return
    }

    setLoading(true)
    setError(false)

    const url = `https://youtube.com/watch?v=${videoId}`

    window.api.getStreamUrl(url).then(streamUrl => {
      if (streamUrl) {
        setStreamUrl(streamUrl)
      } else {
        setError(true)
      }
    }).catch(() => {
      setError(true)
    }).finally(() => {
      setLoading(false)
    })
  }, [videoId])

  const togglePlay = () => {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setPlaying(true)
    } else {
      videoRef.current.pause()
      setPlaying(false)
    }
  }

  const toggleMute = () => {
    if (!videoRef.current) return
    videoRef.current.muted = !muted
    setMuted(!muted)
  }

  const handleFullscreen = () => {
    videoRef.current?.requestFullscreen()
  }

  if (!videoId) {
    return (
      <div className="aspect-video bg-neutral-900 rounded-xl flex items-center justify-center">
        <div className="text-center text-neutral-600">
          <Play size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">Selecciona un video para previsualizar</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="aspect-video bg-neutral-900 rounded-xl flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-red-500" />
      </div>
    )
  }

  if (error || !streamUrl) {
    return (
      <div className="aspect-video bg-neutral-900 rounded-xl flex items-center justify-center">
        <div className="text-center text-neutral-600">
          <p className="text-sm">No se pudo cargar la previsualización</p>
          <p className="text-xs text-neutral-700 mt-1">La descarga directa funcionará igualmente</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative group rounded-xl overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={streamUrl}
        className="w-full aspect-video object-contain"
        controls={false}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setError(true)}
        playsInline
      />

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-sm font-medium truncate mb-2">{title}</p>
        <div className="flex items-center gap-3">
          <button onClick={togglePlay} className="hover:text-red-400 transition-colors">
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button onClick={toggleMute} className="hover:text-red-400 transition-colors">
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <div className="flex-1" />
          <button onClick={handleFullscreen} className="hover:text-red-400 transition-colors">
            <Maximize size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}