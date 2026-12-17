import { MaterialIcon } from './MaterialIcon'

export function MediaPreviewPlaceholder({ platform, message }) {
  const isYouTube = platform === 'youtube'

  return (
    <div className={`sf-preview-placeholder is-${platform}`}>
      <div className="sf-placeholder-badge">
        <MaterialIcon
          name={isYouTube ? 'smart_display' : 'photo_camera'}
          size={28}
        />
      </div>
      <p className="sf-placeholder-heading">
        {isYouTube ? 'Video preview placeholder' : 'Media preview placeholder'}
      </p>
      <p className="sf-placeholder-subtext">{message}</p>
    </div>
  )
}

export function FormatPlaceholderList({ rows = 4, platform }) {
  return (
    <div className="sf-formats-placeholder" aria-label="No formats loaded yet">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className={`sf-format-skeleton is-${platform}`}>
          <span className="sf-skel-icon" />
          <div className="sf-skel-lines">
            <span className="sf-skel-line sf-skel-title" />
            <span className="sf-skel-line sf-skel-sub" />
          </div>
          <span className="sf-skel-pill" />
        </div>
      ))}
      <p className="sf-formats-placeholder-hint">
        Available download formats will appear here after fetching a URL.
      </p>
    </div>
  )
}
