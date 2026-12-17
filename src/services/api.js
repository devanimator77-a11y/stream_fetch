const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export function buildApiUrl(path, queryParams = {}) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const search = new URLSearchParams()

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  })

  const queryString = search.toString()
  return `${API_BASE_URL}${cleanPath}${queryString ? `?${queryString}` : ''}`
}

async function postJson(path, body) {
  const response = await fetch(buildApiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const errJson = await response.json()
      if (errJson?.error || errJson?.message) {
        detail = errJson.error || errJson.message
      }
    } catch {
      // Keep HTTP status message when response body is not JSON
    }
    throw new Error(detail)
  }

  return response.json()
}

/**
 * Client-side validation for YouTube URLs.
 */
export function parseYouTubeUrl(targetUrl) {
  try {
    const parsed = new URL(targetUrl.trim())
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    if (host === 'youtu.be' || host.endsWith('youtube.com')) {
      return { valid: true, url: parsed.toString() }
    }
  } catch {
    // Invalid URL
  }
  return { valid: false, url: '' }
}

/**
 * Client-side validation for Instagram URLs (/reel/, /p/, /tv/, /stories/).
 */
export function parseInstagramUrl(targetUrl) {
  try {
    const parsed = new URL(targetUrl.trim())
    const host = parsed.hostname.toLowerCase()
    if (host !== 'instagram.com' && host !== 'www.instagram.com') {
      return { valid: false }
    }
    const parts = parsed.pathname.split('/').filter(Boolean)
    const kind = parts[0]?.toLowerCase()
    if (['reel', 'p', 'tv', 'stories'].includes(kind) && parts[1]) {
      const shortcode = kind === 'stories' ? parts[2] || parts[1] : parts[1]
      return {
        valid: true,
        kind,
        shortcode,
        url: parsed.toString(),
      }
    }
  } catch {
    // Invalid URL
  }
  return { valid: false }
}

/**
 * POST /api/media/inspect (YouTube metadata inspection)
 */
export async function inspectMedia(url) {
  return postJson('/api/media/inspect', { url })
}

/**
 * POST /api/instagram/inspect (Dedicated Instagram metadata inspection)
 */
export async function inspectInstagram(url) {
  return postJson('/api/instagram/inspect', { url })
}

/**
 * GET /api/media/proxy-image?url=<encodedUrl>
 */
export function getProxiedImageUrl(url) {
  if (!url) return ''
  if (url.startsWith('/api/media/proxy-image') || url.includes('/api/media/proxy-image?')) {
    return API_BASE_URL && url.startsWith('/') ? `${API_BASE_URL}${url}` : url
  }
  return buildApiUrl('/api/media/proxy-image', { url })
}

/**
 * GET /api/youtube/video
 */
export function getYouTubeVideoDownloadUrl({ url, quality, jobId }) {
  return buildApiUrl('/api/youtube/video', { url, quality, jobId })
}

/**
 * GET /api/youtube/audio
 */
export function getYouTubeAudioDownloadUrl({
  url,
  format = 'mp3',
  bitrate = 320,
  startSec = 0,
  endSec,
  jobId,
}) {
  return buildApiUrl('/api/youtube/audio', {
    url,
    format,
    bitrate,
    startSec: Number(startSec) || 0,
    endSec: endSec !== '' && endSec !== undefined && endSec !== null ? Number(endSec) : undefined,
    jobId,
  })
}

/**
 * GET /api/youtube/assets
 */
export function getYouTubeAssetDownloadUrl({ url, type, variant, lang }) {
  return buildApiUrl('/api/youtube/assets', { url, type, variant, lang })
}

/**
 * GET /api/instagram/download
 */
export function getInstagramDownloadUrl({
  url,
  mode = 'single',
  quality,
  format,
  slideIndex = 0,
  includeCaption = false,
  jobId,
}) {
  return buildApiUrl('/api/instagram/download', {
    url,
    mode,
    quality,
    format,
    slideIndex,
    includeCaption: Boolean(includeCaption),
    jobId,
  })
}

/**
 * GET /api/jobs/:jobId/progress (SSE)
 */
export function subscribeJobProgress(jobId, { onProgress, onComplete, onError } = {}) {
  const source = new EventSource(buildApiUrl(`/api/jobs/${encodeURIComponent(jobId)}/progress`))

  source.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data)
      onProgress?.(payload)
      if (Number(payload?.progress) >= 100) {
        onComplete?.(payload)
        source.close()
      }
    } catch {
      // Ignore malformed SSE frames
    }
  }

  source.onerror = () => {
    onError?.()
    source.close()
  }

  return () => source.close()
}

/**
 * Triggers a browser file download via hidden <a href="..." download> link.
 */
export function triggerBrowserDownload(href, filename) {
  const link = document.createElement('a')
  link.href = href
  if (filename) {
    link.setAttribute('download', filename)
  } else {
    link.setAttribute('download', '')
  }
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function createJobId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function extractYouTubeId(url, fallbackId = '') {
  if (fallbackId && /^[a-zA-Z0-9_-]{6,}$/.test(fallbackId)) {
    return fallbackId
  }
  if (!url) return ''
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') {
      return parsed.pathname.split('/').filter(Boolean)[0] || ''
    }
    if (host.endsWith('youtube.com')) {
      const vParam = parsed.searchParams.get('v')
      if (vParam) return vParam
      const parts = parsed.pathname.split('/').filter(Boolean)
      if (['shorts', 'live', 'embed'].includes(parts[0]) && parts[1]) {
        return parts[1]
      }
    }
  } catch {
    // Ignore malformed URLs
  }
  return ''
}

export const DISPLAY_BACKEND_ORIGIN = API_BASE_URL || 'http://localhost:3000'
