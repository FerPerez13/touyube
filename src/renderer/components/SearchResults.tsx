import type { VideoResult } from '../../preload/index'
import VideoCard from './VideoCard'

interface Props {
  results: VideoResult[]
  searching: boolean
  onSelect: (video: VideoResult) => void
}

export default function SearchResults({ results, searching, onSelect }: Props) {
  if (searching) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-neutral-500">Buscando...</span>
        </div>
      </div>
    )
  }

  if (results.length === 0) {
    return null
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {results.map(video => (
        <VideoCard key={video.videoId} video={video} onSelect={onSelect} />
      ))}
    </div>
  )
}