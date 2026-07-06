import { spawn, ChildProcess } from 'child_process'
import { resolveYtDlpPath } from './paths'

const activeProcesses = new Map<string, ChildProcess>()

interface FormatInfo {
  format_id: string
  ext: string
  resolution: string | null
  height: number | null
  fps: number | null
  vcodec: string
  acodec: string
  filesize: number | null
  filesize_approx: number | null
  format_note: string | null
  tbr: number | null
  vbr: number | null
  abr: number | null
  container: string | null
  protocol: string | null
}

interface VideoInfo {
  title: string
  duration: number
  formats: FormatInfo[]
  thumbnails: { url: string; width: number; height: number }[]
  uploader: string
  webpage_url: string
}

function spawnYtDlp(args: string[]): ChildProcess {
  const ytDlpPath = resolveYtDlpPath()
  return spawn(ytDlpPath, args, {
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

function parseProgressLine(line: string): Partial<{
  percent: number
  speed: number
  eta: number
  downloaded: number
  total: number
}> | null {
  if (!line.includes('[download]')) return null

  const data: ReturnType<typeof parseProgressLine> = {}

  const pct = line.match(/(\d+\.?\d*)%/)
  if (pct) data!.percent = parseFloat(pct[1])

  const speedMatch = line.match(/at\s+([\d.]+)([KMG]?)i?B\/s/)
  if (speedMatch) {
    const val = parseFloat(speedMatch[1])
    const unit = speedMatch[2]
    const multipliers: Record<string, number> = { '': 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3 }
    data!.speed = val * (multipliers[unit] || 1)
  }

  const etaMatch = line.match(/ETA\s+(\d+):(\d+)/)
  if (etaMatch) {
    data!.eta = parseInt(etaMatch[1]) * 60 + parseInt(etaMatch[2])
  }

  const sizeMatch = line.match(/of\s+([\d.]+)([KMG]?)i?B/)
  if (sizeMatch) {
    const val = parseFloat(sizeMatch[1])
    const unit = sizeMatch[2]
    const multipliers: Record<string, number> = { '': 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3 }
    data!.total = val * (multipliers[unit] || 1)
  }

  const downloadedMatch = line.match(/^\[download\]\s+([\d.]+)([KMG]?)i?B/)
  if (downloadedMatch) {
    const val = parseFloat(downloadedMatch[1])
    const unit = downloadedMatch[2]
    const multipliers: Record<string, number> = { '': 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3 }
    data!.downloaded = val * (multipliers[unit] || 1)
  }

  return data && Object.keys(data).length > 0 ? data : null
}

function getFormats(url: string): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    const proc = spawnYtDlp(['-J', '--no-warnings', url])
    let stdout = ''
    let stderr = ''

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString()
    })

    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
    })

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp exited code ${code}: ${stderr}`))
        return
      }
      try {
        const json = JSON.parse(stdout)
        resolve({
          title: json.title || 'Unknown',
          duration: json.duration || 0,
          formats: (json.formats || []).map((f: any) => ({
            format_id: f.format_id,
            ext: f.ext,
            resolution: f.resolution || null,
            height: f.height || null,
            fps: f.fps || null,
            vcodec: f.vcodec || 'none',
            acodec: f.acodec || 'none',
            filesize: f.filesize || null,
            filesize_approx: f.filesize_approx || null,
            format_note: f.format_note || null,
            tbr: f.tbr || null,
            vbr: f.vbr || null,
            abr: f.abr || null,
            container: f.container || null,
            protocol: f.protocol || null
          })),
          thumbnails: (json.thumbnails || []).map((t: any) => ({
            url: t.url,
            width: t.width || 0,
            height: t.height || 0
          })),
          uploader: json.uploader || 'Unknown',
          webpage_url: json.webpage_url || url
        })
      } catch (e) {
        reject(new Error(`Failed to parse yt-dlp output: ${e}`))
      }
    })
  })
}

function formatArgs(opts: {
  url: string
  formatId: string
  outputPath: string
  embedThumbnail?: boolean
  extractAudio?: boolean
  audioFormat?: string
}): string[] {
  const args: string[] = [
    '--no-warnings',
    '--newline',
    '-f', opts.formatId,
    '-o', opts.outputPath,
    '--no-playlist'
  ]

  if (opts.extractAudio) {
    args.push('--extract-audio')
    args.push('--audio-format', opts.audioFormat || 'mp3')
    if (opts.embedThumbnail) {
      args.push('--embed-thumbnail')
    }
    args.push('--add-metadata')
    args.push('--embed-metadata')
  } else {
    args.push('--merge-output-format', 'mp4')
    args.push('--embed-metadata')
  }

  args.push(opts.url)
  return args
}

function startDownload(
  id: string,
  opts: {
    url: string
    formatId: string
    outputPath: string
    embedThumbnail?: boolean
    extractAudio?: boolean
    audioFormat?: string
  },
  onProgress: (data: {
    percent: number
    speed: number
    eta: number
    downloaded: number
    total: number
  }) => void,
  onComplete: (result: { outputPath: string; filename: string }) => void,
  onError: (error: string) => void
): void {
  const args = formatArgs(opts)
  const proc = spawnYtDlp(args)
  activeProcesses.set(id, proc)

  let fullStderr = ''
  let actualFilePath = ''

  proc.stderr?.on('data', (chunk: Buffer) => {
    const text = chunk.toString()
    fullStderr += text
    const lines = text.split('\n')
    for (const line of lines) {
      if (line.includes('[download]') && line.includes('%')) {
        const parsed = parseProgressLine(line)
        if (parsed) {
          onProgress({
            percent: parsed.percent || 0,
            speed: parsed.speed || 0,
            eta: parsed.eta || 0,
            downloaded: parsed.downloaded || 0,
            total: parsed.total || 0
          })
        }
      }
      const destMatch = line.match(/\[download\]\s+Destination:\s+(.+)/)
      if (destMatch) {
        actualFilePath = destMatch[1].trim()
      }
    }
  })

  proc.on('close', (code) => {
    activeProcesses.delete(id)
    if (code === 0) {
      const fn = actualFilePath
        ? actualFilePath.split('/').pop() || 'video'
        : 'video'
      const dir = actualFilePath
        ? actualFilePath.split('/').slice(0, -1).join('/')
        : ''
      onComplete({
        outputPath: actualFilePath || '',
        filename: fn
      })
    } else if (code !== null) {
      const lastLines = fullStderr.split('\n').filter(Boolean).slice(-3).join('\n')
      onError(`yt-dlp exited with code ${code}\n${lastLines}`)
    }
  })

  proc.on('error', (err) => {
    activeProcesses.delete(id)
    onError(err.message)
  })
}

function getStreamUrl(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const proc = spawnYtDlp(['-g', '-f', 'best[height<=720]', '--no-warnings', url])
    let stdout = ''
    let stderr = ''
    proc.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString() })
    proc.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString() })
    proc.on('close', (code) => {
      if (code === 0 && stdout.trim()) {
        resolve(stdout.trim())
      } else {
        resolve(null)
      }
    })
    proc.on('error', () => resolve(null))
  })
}

function cancelDownload(id: string): void {
  const proc = activeProcesses.get(id)
  if (proc) {
    proc.kill('SIGTERM')
    activeProcesses.delete(id)
  }
}

export { spawnYtDlp, getFormats, startDownload, cancelDownload, getStreamUrl }
export type { FormatInfo, VideoInfo }