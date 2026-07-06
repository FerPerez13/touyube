import { useState } from 'react'
import { ChevronDown, FileVideo, Music } from 'lucide-react'
import { cn } from '../lib/utils'

interface FormatOption {
  format_id: string
  ext: string
  label: string
  type: 'video' | 'audio'
  size: string
  note: string
}

interface Props {
  formats: FormatOption[]
  selected: string
  onSelect: (formatId: string) => void
}

export default function FormatSelector({ formats, selected, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const selectedFormat = formats.find(f => f.format_id === selected)

  const videoFormats = formats.filter(f => f.type === 'video')
  const audioFormats = formats.filter(f => f.type === 'audio')

  if (formats.length === 0) return null

  return (
    <div className="relative">
      <label className="text-xs text-neutral-500 mb-1.5 block">Formato de descarga</label>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all text-sm",
          open ? "border-red-500" : "border-neutral-800 hover:border-neutral-700 bg-neutral-900"
        )}
      >
        <span className="flex items-center gap-2">
          {selectedFormat?.type === 'audio' ? (
            <Music size={16} className="text-red-400" />
          ) : (
            <FileVideo size={16} className="text-red-400" />
          )}
          <span>{selectedFormat?.label || 'Seleccionar formato'}</span>
        </span>
        <ChevronDown size={16} className={cn("transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl max-h-80 overflow-y-auto">
            {videoFormats.length > 0 && (
              <div className="p-1">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Video</p>
                {videoFormats.map(f => (
                  <button
                    key={f.format_id}
                    onClick={() => { onSelect(f.format_id); setOpen(false) }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors",
                      f.format_id === selected
                        ? "bg-red-500/10 text-red-400"
                        : "text-neutral-300 hover:bg-neutral-800"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <FileVideo size={14} />
                      {f.label}
                    </span>
                    <span className="text-xs text-neutral-500">{f.size}</span>
                  </button>
                ))}
              </div>
            )}

            {audioFormats.length > 0 && (
              <div className="p-1 border-t border-neutral-800">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Audio</p>
                {audioFormats.map(f => (
                  <button
                    key={f.format_id}
                    onClick={() => { onSelect(f.format_id); setOpen(false) }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors",
                      f.format_id === selected
                        ? "bg-red-500/10 text-red-400"
                        : "text-neutral-300 hover:bg-neutral-800"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Music size={14} />
                      {f.label}
                    </span>
                    <span className="text-xs text-neutral-500">{f.size}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

const RESOLUTIONS = [
  { height: 4320, label: '8K' },
  { height: 2160, label: '4K' },
  { height: 1440, label: '1440p' },
  { height: 1080, label: '1080p' },
  { height: 720, label: '720p' },
  { height: 480, label: '480p' },
  { height: 360, label: '360p' },
  { height: 240, label: '240p' },
  { height: 144, label: '144p' }
]

export function buildFormatOptions(formats: any[]): FormatOption[] {
  const result: FormatOption[] = []
  const heights = new Set<number>()

  for (const f of formats) {
    if (!f.vcodec || f.vcodec === 'none') continue
    let h = f.height
    if (!h && f.resolution) {
      const m = String(f.resolution).match(/(\d+)x(\d+)/)
      if (m) h = parseInt(m[2])
    }
    if (h) heights.add(h)
  }

  const sorted = [...heights].sort((a, b) => b - a)

  for (const h of sorted) {
    let label = RESOLUTIONS.find(r => r.height === h)?.label || `${h}p`
    if (h === 2160) label = '4K'
    else if (h === 4320) label = '8K'
    const sizeLabel = bestSizeForHeight(formats, h)
    result.push({
      format_id: `bestvideo[height<=${h}]+bestaudio/best[height<=${h}]`,
      ext: 'mp4',
      label: `${label}${sizeLabel ? ` (${sizeLabel})` : ''}`,
      type: 'video',
      size: sizeLabel,
      note: ''
    })
  }

  if (result.length === 0) {
    result.push({
      format_id: 'bestvideo+bestaudio/best',
      ext: 'mp4',
      label: 'Mejor calidad (recomendado)',
      type: 'video',
      size: '',
      note: ''
    })
  }

  result.push({
    format_id: 'bestaudio/best',
    ext: 'mp3',
    label: 'Solo audio MP3 (mejor calidad)',
    type: 'audio',
    size: '',
    note: ''
  })

  return result
}

function bestSizeForHeight(formats: any[], height: number): string {
  const candidates = formats.filter(
    (f: any) => f.height && f.height <= height && f.filesize
  )
  if (candidates.length === 0) return ''
  const best = candidates.reduce((a: any, b: any) =>
    (a.filesize || 0) > (b.filesize || 0) ? a : b
  )
  if (best.filesize) return `~${(best.filesize / 1024 / 1024).toFixed(0)} MB`
  return ''
}