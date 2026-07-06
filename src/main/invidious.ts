const INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yt.chocolatemoo53.com',
  'https://invidious.tiekoetter.com',
  'https://invidious.f5.si'
]

const TIMEOUT_MS = 5000

async function fetchWithFallback<T>(path: string): Promise<T> {
  for (const base of INSTANCES) {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)
      const res = await fetch(`${base}${path}`, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      })
      clearTimeout(timeout)
      if (res.ok) return res.json() as Promise<T>
    } catch {
      continue
    }
  }
  throw new Error('All Invidious instances failed')
}

export async function searchSuggestions(query: string): Promise<string[]> {
  if (!query || query.trim().length === 0) return []
  try {
    const data = await fetchWithFallback<{ suggestions: string[] }>(
      `/api/v1/search/suggestions?q=${encodeURIComponent(query)}`
    )
    return data.suggestions || []
  } catch {
    return []
  }
}

export async function searchVideos(query: string, page = 1): Promise<any[]> {
  try {
    const data = await fetchWithFallback<any[]>(
      `/api/v1/search?q=${encodeURIComponent(query)}&page=${page}&type=video&sort=relevance`
    )
    return data || []
  } catch {
    return []
  }
}

export async function getVideoInfo(videoId: string): Promise<any> {
  try {
    return await fetchWithFallback<any>(`/api/v1/videos/${videoId}`)
  } catch {
    return null
  }
}

export async function getVideoStreamUrls(videoId: string) {
  const info = await getVideoInfo(videoId)
  if (!info) {
    return { hlsUrl: null, dashUrl: null, directUrls: [] }
  }

  const directUrls = (info.adaptiveFormats || []).map((f: any) => ({
    url: f.url,
    container: f.container || f.encoding || 'unknown',
    quality: f.qualityLabel || `${f.bitrate}bps`
  }))

  const bestStream = (info.formatStreams || [])[0]

  return {
    hlsUrl: info.hlsUrl || null,
    dashUrl: info.dashUrl || null,
    directUrls: bestStream ? [{ url: bestStream.url, container: bestStream.container, quality: bestStream.qualityLabel }] : directUrls
  }
}