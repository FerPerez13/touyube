import { useState, useRef, useEffect, useCallback } from 'react'
import type { VideoResult } from '../../preload/index'

export function useSearch() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [results, setResults] = useState<VideoResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const inputRef = useRef<HTMLInputElement>(null)

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([])
      return
    }
    const s = await window.api.searchSuggestions(q)
    setSuggestions(s)
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (query.trim().length >= 2) {
      debounceRef.current = setTimeout(() => fetchSuggestions(query), 300)
    } else {
      setSuggestions([])
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, fetchSuggestions])

  const doSearch = useCallback(async (q: string) => {
    setSearching(true)
    setSuggestions([])
    try {
      const r = await window.api.searchVideos(q)
      setResults(r)
    } finally {
      setSearching(false)
    }
  }, [])

  const handleSubmit = useCallback((q?: string) => {
    const searchQuery = q || query
    if (searchQuery.trim()) {
      doSearch(searchQuery.trim())
    }
  }, [query, doSearch])

  const handleSelectVideo = useCallback((video: VideoResult) => {
    setQuery(video.title)
    setSuggestions([])
  }, [])

  return {
    query,
    setQuery,
    suggestions,
    results,
    loading,
    searching,
    inputRef,
    handleSubmit,
    handleSelectVideo
  }
}