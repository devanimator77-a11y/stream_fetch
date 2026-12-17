export const YOUTUBE_SUBTABS = [
  { id: 'video', label: 'Video (MP4)', icon: 'movie' },
  { id: 'audio', label: 'Audio Only (MP3/M4A)', icon: 'music_note' },
  { id: 'subtitles', label: 'Subtitle & Thumbnails', icon: 'subtitles' },
]

export const YOUTUBE_THUMBNAIL_VARIANTS = [
  {
    id: 'thumb-maxres',
    variant: 'maxresdefault',
    title: 'Max Resolution Cover (JPG)',
    subtitle: 'Original high-resolution thumbnail',
    size: 'JPG',
    icon: 'image',
    iconTone: 'gold',
  },
  {
    id: 'thumb-sd',
    variant: 'sddefault',
    title: 'Standard Cover (JPG)',
    subtitle: '640×480 SD thumbnail',
    size: 'JPG',
    icon: 'photo',
    iconTone: 'amber',
  },
  {
    id: 'thumb-hq',
    variant: 'hqdefault',
    title: 'High Quality Cover (JPG)',
    subtitle: '480×360 compact thumbnail',
    size: 'JPG',
    icon: 'aspect_ratio',
    iconTone: 'neutral',
  },
]

export function formatSizeMB(sizeMB) {
  if (sizeMB === undefined || sizeMB === null || Number.isNaN(Number(sizeMB))) {
    return 'Stream'
  }
  const num = Number(sizeMB)
  if (num >= 1024) {
    return `${(num / 1024).toFixed(2)} GB`
  }
  return `${num.toFixed(num % 1 === 0 ? 0 : 1)} MB`
}

export function buildYouTubeFormatOptions(media) {
  if (!media) {
    return { video: [], audio: [], subtitles: [] }
  }

  const videoRaw = media?.formats?.video || []
  const audioRaw = media?.formats?.audio || []
  const subtitlesRaw = media?.formats?.subtitles || []

  const videoOptions = videoRaw.map((v, idx) => {
    const quality = v.resolution || v.id || '1080p'
    const isFourK = quality.includes('2160')
    const isRecommended =
      Boolean(v.recommended) || (!videoRaw.some((x) => x.recommended) && idx === 0)
    const sizeText = formatSizeMB(v.sizeMB)

    return {
      id: `yt-video-${v.id || quality}`,
      kind: 'video',
      quality,
      title: `${quality}${isFourK ? ' (4K UHD)' : quality === '1080p' ? ' (Full HD)' : quality === '720p' ? ' (HD)' : ''} · ${v.fps || '60fps'}`,
      subtitle: isFourK
        ? 'Max Quality'
        : isRecommended
          ? 'Recommended · Best Balance'
          : 'Standard Save',
      size: sizeText,
      shortLabel: `${quality} · ${sizeText}`,
      codecBadge: v.codec ? v.codec.split(' ')[0] : undefined,
      icon: isFourK ? 'workspace_premium' : isRecommended ? 'movie' : 'timer',
      iconTone: isFourK ? 'gold' : isRecommended ? 'coral' : 'amber',
      actionIcon: 'download',
      recommended: isRecommended,
    }
  })

  if (audioRaw[0]) {
    const firstAudio = audioRaw[0]
    const fmt = (firstAudio.format || 'MP3').toLowerCase()
    const bitrateNum = parseInt(String(firstAudio.bitrate || '320'), 10) || 320
    const sizeText = formatSizeMB(firstAudio.sizeMB)

    videoOptions.push({
      id: 'yt-video-audio-shortcut',
      kind: 'audio',
      audioFormat: fmt,
      bitrate: bitrateNum,
      title: `Audio Only (${firstAudio.format || 'MP3'} ${bitrateNum}kbps)`,
      subtitle: 'High bitrate',
      size: sizeText,
      shortLabel: `${firstAudio.format || 'MP3'} · ${sizeText}`,
      hasWaveform: true,
      icon: 'music_note',
      iconTone: 'amber',
      actionIcon: 'content_cut',
    })
  }

  const audioOptions = audioRaw.map((a, idx) => {
    const fmt = (a.format || 'MP3').toLowerCase()
    const bitrateNum = parseInt(String(a.bitrate || '320'), 10) || 320
    const sizeText = formatSizeMB(a.sizeMB)

    return {
      id: `yt-audio-${a.id || fmt}`,
      kind: 'audio',
      audioFormat: fmt,
      bitrate: bitrateNum,
      title: `${a.format || fmt.toUpperCase()} Audio · ${a.bitrate || `${bitrateNum} kbps`}`,
      subtitle: a.codec ? `${a.codec} · Supports Clip Trimmer` : 'Supports Clip Trimmer',
      size: sizeText,
      shortLabel: `${a.format || fmt.toUpperCase()} · ${sizeText}`,
      hasWaveform: idx === 0,
      icon: idx === 0 ? 'music_note' : idx === 1 ? 'graphic_eq' : 'headphones',
      iconTone: idx === 0 ? 'coral' : idx === 1 ? 'gold' : 'amber',
      actionIcon: 'download',
    }
  })

  const subtitleOptions = [
    ...subtitlesRaw.map((lang, idx) => ({
      id: `yt-sub-${lang}`,
      kind: 'asset',
      assetType: 'subtitle',
      variant: idx === 0 ? 'srt' : idx === 1 ? 'vtt' : 'txt',
      lang,
      title: `Subtitles (${lang.toUpperCase()}) · .${idx === 0 ? 'SRT' : idx === 1 ? 'VTT' : 'TXT'}`,
      subtitle: 'Extracted Caption Track',
      size: 'Transcript',
      shortLabel: `${lang.toUpperCase()} Subtitles`,
      icon: 'subtitles',
      iconTone: idx === 0 ? 'coral' : 'amber',
      actionIcon: 'download',
    })),
    ...YOUTUBE_THUMBNAIL_VARIANTS.map((thumb) => ({
      id: thumb.id,
      kind: 'asset',
      assetType: 'thumbnail',
      variant: thumb.variant,
      title: thumb.title,
      subtitle: thumb.subtitle,
      size: thumb.size,
      shortLabel: thumb.variant,
      icon: thumb.icon,
      iconTone: thumb.iconTone,
      actionIcon: 'download',
    })),
  ]

  return {
    video: videoOptions,
    audio: audioOptions,
    subtitles: subtitleOptions,
  }
}
