import { useState } from 'react'
import { parseInstagramUrl } from '../services/api'
import { MaterialIcon } from './MaterialIcon'
import { MediaPreviewPlaceholder } from './MediaPlaceholders'

function buildInstagramEmbedUrl(rawUrl) {
  const parsed = parseInstagramUrl(rawUrl)
  if (parsed.valid && ['reel', 'p', 'tv'].includes(parsed.kind)) {
    return `https://www.instagram.com/${parsed.kind}/${encodeURIComponent(parsed.shortcode)}/embed/`
  }
  return ''
}

export function InstagramPlayer({
  mediaUrl,
  directVideoUrl = '',
  posterUrl = '',
  title = '',
  handle = '',
  verified = false,
  durationLabel = 'Preview',
  slidesCount = 0,
  slideIndex = 0,
  onPrevSlide,
  onNextSlide,
}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [posterFailed, setPosterFailed] = useState(false)

  const embedUrl = buildInstagramEmbedUrl(mediaUrl)
  const useVideoTag = Boolean(directVideoUrl && !videoFailed)
  const canStream = Boolean(useVideoTag || embedUrl)

  const handleStartPlay = () => {
    if (!canStream) return
    setIsPlaying(true)
  }

  return (
    <div
      className={`sf-yt-player sf-ig-player ${
        isPlaying && !useVideoTag && embedUrl ? 'is-embed-active' : ''
      }`}
    >
      {isPlaying && useVideoTag ? (
        <video
          className="sf-video-element"
          src={directVideoUrl}
          poster={!posterFailed && posterUrl ? posterUrl : undefined}
          controls
          autoPlay
          playsInline
          onError={() => setVideoFailed(true)}
        />
      ) : isPlaying && embedUrl ? (
        <div className="sf-ig-embed-wrap">
          <iframe
            className="sf-embed-iframe sf-ig-embed-iframe"
            src={embedUrl}
            title={title || 'Instagram media player'}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
          <button
            type="button"
            className="sf-embed-back-btn"
            onClick={() => setIsPlaying(false)}
          >
            <MaterialIcon name="close" size={15} />
            <span>Close Player</span>
          </button>
        </div>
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
              platform="instagram"
              message={
                canStream
                  ? 'Click play to preview directly from the Instagram URL'
                  : 'Preview unavailable for this Instagram URL'
              }
            />
          )}

          {(handle || title) && (
            <div className="sf-yt-overlay-top">
              <span className="sf-ig-channel-dot" aria-hidden="true">
                <MaterialIcon name="photo_camera" filled size={15} />
              </span>
              <span className="sf-yt-overlay-title">{handle || title}</span>
              {verified && (
                <MaterialIcon
                  name="check_circle"
                  filled
                  size={14}
                  className="sf-ig-verified"
                />
              )}
            </div>
          )}

          {slidesCount > 1 && (
            <>
              <button
                type="button"
                className="sf-carousel-arrow is-prev"
                aria-label="Previous slide"
                disabled={slideIndex === 0}
                onClick={onPrevSlide}
              >
                <MaterialIcon name="chevron_left" size={22} />
              </button>
              <button
                type="button"
                className="sf-carousel-arrow is-next"
                aria-label="Next slide"
                disabled={slideIndex >= slidesCount - 1}
                onClick={onNextSlide}
              >
                <MaterialIcon name="chevron_right" size={22} />
              </button>
            </>
          )}

          {canStream && (
            <button
              type="button"
              className="sf-play-circle"
              aria-label="Preview Instagram media"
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
