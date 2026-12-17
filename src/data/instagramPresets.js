import { formatSizeMB } from './youtubePresets'

export const INSTAGRAM_SUBTABS = [
  { id: 'reels', label: 'Reels / Video (MP4)', icon: 'video_library' },
  { id: 'photos', label: 'Photos / Carousel (JPG)', icon: 'photo_library' },
  { id: 'audio', label: 'Audio & Stories', icon: 'music_note' },
]

export function buildInstagramFormatOptions(media, slideIndex = 0, currentSlide = null) {
  if (!media) {
    return { reels: [], photos: [], audio: [] }
  }

  const count = media?.slides?.length || 0
  const slideNum = slideIndex + 1
  const slideSize = currentSlide?.sizeMB ? formatSizeMB(currentSlide.sizeMB) : 'JPG'

  return {
    reels: [
      {
        id: 'ig-1080',
        mode: 'video',
        quality: '1080',
        format: 'mp4',
        title: 'Original Reel / Video (1080p MP4)',
        subtitle: 'High Definition watermark-free stream',
        size: '1080p MP4',
        ctaLabel: 'Download Video (1080p MP4)',
        icon: 'videocam',
        iconTone: 'ig-pink',
        actionIcon: 'download',
      },
      {
        id: 'ig-720',
        mode: 'video',
        quality: '720',
        format: 'mp4',
        title: 'Compact Mobile Share (720p MP4)',
        subtitle: 'FFmpeg scaled · Faster save',
        size: '720p MP4',
        ctaLabel: 'Download Video (720p MP4)',
        icon: 'movie',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
      {
        id: 'ig-audio',
        mode: 'audio',
        format: 'mp3',
        title: 'Extract Reel Audio Track (MP3)',
        subtitle: '320 kbps MP3 via FFmpeg',
        size: 'MP3',
        ctaLabel: 'Download Audio (MP3)',
        icon: 'music_note',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
      {
        id: 'ig-zip',
        mode: 'zip',
        format: 'zip',
        title: 'Download All Slides (ZIP)',
        subtitle:
          count > 0
            ? `${count} slide${count > 1 ? 's' : ''} + optional caption.txt`
            : 'Carousel slides & caption archive',
        size: 'ZIP',
        ctaLabel: 'Download All Slides (ZIP)',
        icon: 'folder_zip',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
    ],
    photos: [
      {
        id: 'ig-jpg',
        mode: 'single',
        format: 'jpg',
        title: `Download Current Slide #${slideNum} (JPG)`,
        subtitle: currentSlide?.resolution
          ? `${currentSlide.resolution} · Full resolution`
          : 'Full resolution image',
        size: slideSize,
        ctaLabel: `Download Slide #${slideNum} (JPG)`,
        icon: 'photo',
        iconTone: 'ig-pink',
        actionIcon: 'download',
      },
      {
        id: 'ig-png',
        mode: 'single',
        format: 'png',
        title: `Download Current Slide #${slideNum} (PNG)`,
        subtitle: 'Lossless PNG conversion',
        size: 'PNG',
        ctaLabel: `Download Slide #${slideNum} (PNG)`,
        icon: 'image',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
      {
        id: 'ig-carousel-zip',
        mode: 'zip',
        format: 'zip',
        title: 'Download All Slides (ZIP)',
        subtitle:
          count > 0
            ? `Package all ${count} slide${count > 1 ? 's' : ''} as ZIP`
            : 'All slides + optional caption.txt',
        size: 'ZIP',
        ctaLabel: 'Download All Slides (ZIP)',
        icon: 'collections',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
    ],
    audio: [
      {
        id: 'ig-story-1080',
        mode: 'video',
        quality: '1080',
        format: 'mp4',
        title: 'Story / Reel Video (1080p MP4)',
        subtitle: 'Original vertical MP4 stream',
        size: '1080p MP4',
        ctaLabel: 'Download Story Video (MP4)',
        icon: 'motion_photos_on',
        iconTone: 'ig-pink',
        actionIcon: 'download',
      },
      {
        id: 'ig-audio-mp3',
        mode: 'audio',
        format: 'mp3',
        title: 'Extract Reel Audio Track (MP3)',
        subtitle: '320 kbps isolated soundtrack',
        size: 'MP3',
        ctaLabel: 'Download Audio Track (MP3)',
        icon: 'music_note',
        iconTone: 'neutral',
        actionIcon: 'download',
      },
    ],
  }
}
