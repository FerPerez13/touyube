import { cn, formatSpeed, formatETA, formatBytes } from '../lib/utils'

interface Props {
  percent: number
  speed: number
  eta: number
  downloaded: number
  total: number
  status: 'waiting' | 'downloading' | 'completed' | 'cancelled' | 'error'
  error?: string
}

export default function DownloadProgress({ percent, speed, eta, downloaded, total, status, error }: Props) {
  const clampedPct = Math.min(100, Math.max(0, percent))

  return (
    <div className="space-y-1.5">
      <div className="relative h-2 bg-neutral-800 rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-linear",
            status === 'completed' && "bg-green-500",
            status === 'error' && "bg-red-500",
            status === 'cancelled' && "bg-neutral-600",
            (status === 'downloading' || status === 'waiting') && "bg-red-500"
          )}
          style={{ width: `${clampedPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {status === 'downloading' && (
            <>
              <span className="text-neutral-300">{clampedPct.toFixed(1)}%</span>
              <span className="text-neutral-500">{formatBytes(downloaded)} / {formatBytes(total)}</span>
              {speed > 0 && <span className="text-neutral-500">• {formatSpeed(speed)}</span>}
              {eta > 0 && <span className="text-neutral-500">• {formatETA(eta)} rest.</span>}
            </>
          )}
          {status === 'completed' && <span className="text-green-400 font-medium">Completado</span>}
          {status === 'cancelled' && <span className="text-neutral-500">Cancelado</span>}
          {status === 'error' && <span className="text-red-400 font-medium">{error || 'Error'}</span>}
          {status === 'waiting' && <span className="text-neutral-500">En espera...</span>}
        </div>
      </div>
    </div>
  )
}