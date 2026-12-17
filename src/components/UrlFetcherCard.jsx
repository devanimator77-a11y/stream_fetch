import { MaterialIcon } from './MaterialIcon'

export function UrlFetcherCard({
  platform,
  title,
  subtitle,
  url,
  onUrlChange,
  onPaste,
  onFetch,
  isFetching = false,
  samples = [],
  showSamplesLabel = false,
  onSelectSample,
  hintText = '',
  statusMessage = '',
  statusTone = 'neutral',
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onFetch()
  }

  return (
    <section className={`sf-card sf-fetcher-card sf-fetcher-${platform}`}>
      <div className={`sf-fetcher-stripe sf-stripe-${platform}`} aria-hidden="true" />

      <div className="sf-fetcher-body">
        <h1 className="sf-fetcher-title">{title}</h1>
        <p className="sf-fetcher-subtitle">{subtitle}</p>

        <form className="sf-fetcher-form" onSubmit={handleSubmit}>
          <div className="sf-url-input-wrap">
            <MaterialIcon name="link" size={20} className="sf-url-leading-icon" />
            <input
              type="url"
              className="sf-url-input"
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder={
                platform === 'youtube'
                  ? 'https://www.youtube.com/watch?v=...'
                  : 'https://www.instagram.com/reel/...'
              }
              aria-label={`${platform} media URL`}
            />
            <button
              type="button"
              className="sf-paste-btn"
              onClick={onPaste}
            >
              <MaterialIcon name="content_paste" size={16} />
              <span>Paste</span>
            </button>
          </div>

          <button
            type="submit"
            className={`sf-fetch-btn sf-fetch-btn-${platform}`}
            disabled={isFetching}
          >
            <MaterialIcon name="auto_fix_high" size={18} />
            <span>{isFetching ? 'Fetching...' : 'Fetch Content'}</span>
          </button>
        </form>

        <div className="sf-samples-row">
          {samples.length > 0 ? (
            <>
              {showSamplesLabel && (
                <span className="sf-samples-label">Quick samples:</span>
              )}
              <div className="sf-samples-list">
                {samples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    className="sf-sample-chip"
                    onClick={() => onSelectSample(sample)}
                  >
                    <MaterialIcon
                      name={sample.icon}
                      size={15}
                      style={sample.iconColor ? { color: sample.iconColor } : undefined}
                    />
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            hintText && <span className="sf-samples-label">{hintText}</span>
          )}
          {statusMessage && statusTone !== 'error' && (
            <span className={`sf-status-note is-${statusTone}`} role="status">
              {statusMessage}
            </span>
          )}
        </div>

        {statusMessage && statusTone === 'error' && (
          <div className="sf-error-alert" role="alert">
            <MaterialIcon name="error_outline" size={17} />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </section>
  )
}
