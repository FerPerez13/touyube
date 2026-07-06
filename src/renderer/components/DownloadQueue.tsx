import { X, CheckCircle, AlertCircle, XCircle, FileVideo, Music, FolderOpen } from 'lucide-react'
import type { DownloadItem } from '../hooks/useDownload'
import DownloadProgress from './DownloadProgress'

interface Props {
  downloads: DownloadItem[]
  onCancel: (id: string) => void
  onRemove: (id: string) => void
}

export default function DownloadQueue({ downloads, onCancel, onRemove }: Props) {
  if (downloads.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-neutral-400">
          Descargas ({downloads.filter(d => d.status === 'downloading').length} activas)
        </h3>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {downloads.map(item => (
          <div
            key={item.id}
            className="bg-neutral-900/80 border border-neutral-800 rounded-xl px-3 py-2.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {item.formatId.includes('bestaudio') || item.formatId === 'bestaudio/best' ? (
                  <Music size={14} className="text-red-400 shrink-0" />
                ) : (
                  <FileVideo size={14} className="text-red-400 shrink-0" />
                )}
                <span className="text-xs text-neutral-300 truncate">
                  {item.title || item.url.split('?v=')[1]?.slice(0, 20) || 'Descargando...'}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {item.status === 'completed' && (
                  <>
                    {item.outputPath && (
                      <button
                        onClick={() => window.api.showItemInFolder(item.outputPath!)}
                        className="text-green-400 hover:text-green-300 transition-colors mr-1"
                        title="Abrir carpeta"
                      >
                        <FolderOpen size={14} />
                      </button>
                    )}
                    <CheckCircle size={14} className="text-green-400" />
                  </>
                )}
                {item.status === 'error' && (
                  <AlertCircle size={14} className="text-red-400" />
                )}
                {item.status === 'downloading' && (
                  <button onClick={() => onCancel(item.id)} className="text-neutral-600 hover:text-neutral-400 transition-colors">
                    <XCircle size={14} />
                  </button>
                )}
                {(item.status === 'completed' || item.status === 'cancelled' || item.status === 'error') && (
                  <button onClick={() => onRemove(item.id)} className="text-neutral-600 hover:text-neutral-400 transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <DownloadProgress
              percent={item.progress.percent}
              speed={item.progress.speed}
              eta={item.progress.eta}
              downloaded={item.progress.downloaded}
              total={item.progress.total}
              status={item.status}
              error={item.error}
            />
          </div>
        ))}
      </div>
    </div>
  )
}