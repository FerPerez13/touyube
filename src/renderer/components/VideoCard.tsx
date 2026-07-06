import type { VideoResult } from '../../preload/index'
import { formatDuration, formatBytes, cn } from '../lib/utils'
import { Clock, Eye } from 'lucide-react'

interface Props {
  video: VideoResult
  onSelect: (video: VideoResult) => void
  selected?: boolean
}

export default function VideoCard({ video, onSelect, selected }: Props) {
  const thumbUrl = `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`

  return (
    <button
      onClick={() => onSelect(video)}
      className={cn(
        "group text-left rounded-xl overflow-hidden border transition-all cursor-pointer",
        selected
          ? "border-red-500 ring-1 ring-red-500/50"
          : "border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900/50"
      )}
    >
      <div className="relative aspect-video bg-neutral-900 overflow-hidden">
        <img
          src={thumbUrl}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 rounded text-[11px] font-medium">
          {formatDuration(video.lengthSeconds)}
        </div>
      </div>
      <div className="p-2.5 space-y-1">
        <h3 className="text-sm font-medium leading-tight line-clamp-2 text-neutral-100 group-hover:text-red-400 transition-colors">
          {video.title}
        </h3>
        <p className="text-xs text-neutral-500 truncate">{video.author}</p>
        <div className="flex items-center gap-3 text-xs text-neutral-600">
          <span className="flex items-center gap-1">
            <Eye size={12} />
            {video.viewCount > 0 ? formatBytes(video.viewCount) : '?'}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {video.publishedText || 'reciente'}
          </span>
        </div>
      </div>
    </button>
  )
}