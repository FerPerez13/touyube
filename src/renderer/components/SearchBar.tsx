import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  query: string
  setQuery: (q: string) => void
  suggestions: string[]
  searching: boolean
  onSubmit: (q?: string) => void
  inputRef: React.RefObject<HTMLInputElement | null>
}

export default function SearchBar({ query, setQuery, suggestions, searching, onSubmit, inputRef }: Props) {
  const [focused, setFocused] = useState(false)
  const [selectedIdx, setSelectedIdx] = useState(-1)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const isUrl = query.trim().match(/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (selectedIdx >= 0 && suggestions[selectedIdx]) {
        setQuery(suggestions[selectedIdx])
        onSubmit(suggestions[selectedIdx])
      } else {
        onSubmit()
      }
      setSelectedIdx(-1)
      setFocused(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx(i => Math.max(i - 1, -1))
    } else if (e.key === 'Escape') {
      setFocused(false)
      setSelectedIdx(-1)
    }
  }

  const showSuggestions = focused && suggestions.length > 0 && !isUrl

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 transition-all bg-neutral-900",
        focused ? "border-red-500 shadow-lg shadow-red-500/10" : "border-neutral-800 hover:border-neutral-700"
      )}>
        <Search size={20} className="text-neutral-500 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setSelectedIdx(-1) }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Buscar videos o pegar URL de YouTube..."
          className="flex-1 bg-transparent outline-none text-neutral-100 placeholder:text-neutral-600 text-sm"
        />
        {query && (
          <button onClick={() => { setQuery(''); setSuggestions([]) }} className="text-neutral-600 hover:text-neutral-400">
            <X size={16} />
          </button>
        )}
        {searching && (
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        )}
        {!searching && query && (
          <button
            onClick={() => onSubmit()}
            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors"
          >
            {isUrl ? 'Analizar' : 'Buscar'}
          </button>
        )}
      </div>

      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl z-50">
          {suggestions.map((s, i) => (
            <button
              key={s}
              onMouseDown={() => { setQuery(s); onSubmit(s); setFocused(false) }}
              onMouseEnter={() => setSelectedIdx(i)}
              className={cn(
                "w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors",
                i === selectedIdx ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              <Search size={14} className="shrink-0" />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}