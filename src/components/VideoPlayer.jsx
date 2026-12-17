import { useState } from 'react'
import { extractYouTubeId } from '../services/api'
import { MaterialIcon } from './MaterialIcon'
import { MediaPreviewPlaceholder } from './MediaPlaceholders'

export function VideoPlayer({
  mediaUrl,
  videoId: providedVideoId = '',
  directStreamUrl = '',
  posterUrl,
  title,
  durationLabel = '0:00',
}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [posterFailed, setPosterFailed] = useState(false)

  const videoId = extractYouTubeId(mediaUrl, providedVideoId)
  const embedUrl = videoId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`
    : ''

  const canStream = Boolean(directStreamUrl || embedUrl)

  const handleStartPlay = () => {
    if (!canStream) return
    setIsPlaying(true)
  }

  return (
    <div className="sf-yt-player sf-video-player">
      {isPlaying && directStreamUrl ? (
        <video
          className="sf-video-element"
          src={directStreamUrl}
          poster={!posterFailed && posterUrl ? posterUrl : undefined}
          controls
          autoPlay
          playsInline
        />
      ) : isPlaying && embedUrl ? (
        <iframe
          className="sf-embed-iframe"
          src={embedUrl}
          title={title || 'YouTube video player'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <>
          {posterUrl && !posterFailed ? (
            <img
              src={posterUrl}
              alt={title}
              className="sf-preview-img"
              onClick={handleStartPlay}
              onError={() => setPosterFailed(true)}
            />
          ) : (
            <MediaPreviewPlaceholder
              platform="youtube"
              message={
                canStream
                  ? 'Click play to stream directly from the video URL'
                  : 'Streamable video ID not found for this URL'
              }
            />
          )}

          <div className="sf-yt-overlay-top">
            <span className="sf-yt-channel-dot" aria-hidden="true">
              <MaterialIcon name="smart_display" filled size={16} />
            </span>
            <span className="sf-yt-overlay-title">{title}</span>
          </div>

          {canStream && (
            <button
              type="button"
              className="sf-play-circle"
              aria-label="Stream video in player"
              onClick={handleStartPlay}
            >
              <MaterialIcon name="play_arrow" filled size={30} />
            </button>
          )}

          <div className="sf-yt-scrubber">
            <div className="sf-scrubber-track">
              <div className="sf-scrubber-fill" style={{ width: '0%' }} />
            </div>
            <span className="sf-yt-duration">{durationLabel}</span>
          </div>
        </>
      )}
    </div>
  )
}
