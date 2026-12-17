import { MaterialIcon } from './MaterialIcon'

const WAVEFORM_BARS = [4, 9, 6, 13, 8, 16, 11, 18, 9, 14, 7, 12, 15, 8, 10, 6]

export function FormatOptionRow({
  option,
  selected,
  platform,
  onSelect,
  onQuickDownload,
}) {
  const isYouTube = platform === 'youtube'

  return (
    <div
      role="button"
      tabIndex={0}
      className={`sf-format-row sf-format-row-${platform} ${selected ? 'is-selected' : ''}`}
      onClick={() => onSelect(option)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(option)
        }
      }}
    >
      <div className={`sf-format-icon sf-tone-${option.iconTone || 'neutral'}`}>
        <MaterialIcon
          name={option.icon}
          filled={option.iconTone === 'ig-pink' || option.iconTone === 'coral'}
          size={19}
        />
      </div>

      <div className="sf-format-info">
        <div className="sf-format-title">{option.title}</div>
        <div
          className={`sf-format-subtitle ${
            !isYouTube && selected ? 'is-ig-highlight' : ''
          }`}
        >
          {option.subtitle}
        </div>
      </div>

      <div className="sf-format-meta">
        {option.hasWaveform && (
          <div className="sf-waveform" aria-hidden="true">
            {WAVEFORM_BARS.map((height, idx) => (
              <span key={idx} style={{ height: `${height}px` }} />
            ))}
          </div>
        )}

        <span className="sf-format-size">{option.size}</span>

        {option.codecBadge && (
          <span className="sf-codec-badge">{option.codecBadge}</span>
        )}

        <button
          type="button"
          className={`sf-format-action ${
            isYouTube && selected ? 'is-checked-yt' : ''
          }`}
          aria-label={
            isYouTube && selected
              ? `${option.title} selected`
              : `Download ${option.title}`
          }
          onClick={(e) => {
            e.stopPropagation()
            onSelect(option)
            onQuickDownload(option)
          }}
        >
          <MaterialIcon
            name={isYouTube && selected ? 'check' : option.actionIcon || 'download'}
            size={17}
          />
        </button>
      </div>
    </div>
  )
}
