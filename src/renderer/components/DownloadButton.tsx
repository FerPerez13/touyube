import { Download, Loader2 } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  formatId: string
  isAudio: boolean
  downloading: boolean
  onDownload: () => void
}

export default function DownloadButton({ formatId, isAudio, downloading, onDownload }: Props) {
  return (
    <button
      onClick={onDownload}
      disabled={!formatId || downloading}
      className={cn(
        "w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all",
        downloading
          ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
          : "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 hover:shadow-red-500/30"
      )}
    >
      {downloading ? (
        <>
          <Loader2 size={16} className="animate-spin" />
          Descargando...
        </>
      ) : (
        <>
          <Download size={16} />
          {isAudio ? 'Descargar Audio' : 'Descargar Video'}
        </>
      )}
    </button>
  )
}