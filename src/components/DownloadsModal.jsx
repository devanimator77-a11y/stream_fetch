import { MaterialIcon } from './MaterialIcon'

export function DownloadsModal({
  isOpen,
  onClose,
  downloads,
  onClearHistory,
  title = 'Download History',
}) {
  if (!isOpen) return null

  return (
    <div className="sf-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="sf-modal sf-drawer-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sf-modal-header">
          <div className="sf-modal-title-wrap">
            <MaterialIcon name="download_done" size={22} />
            <h2>{title}</h2>
          </div>
          <div className="sf-modal-actions">
            {downloads.length > 0 && (
              <button
                type="button"
                className="sf-clear-btn"
                onClick={onClearHistory}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="sf-icon-circle"
              onClick={onClose}
              aria-label="Close modal"
            >
              <MaterialIcon name="close" size={18} />
            </button>
          </div>
        </div>

        <div className="sf-modal-list">
          {downloads.length === 0 ? (
            <p className="sf-empty-history">No downloads recorded yet.</p>
          ) : (
            downloads.map((item) => (
              <div key={item.id} className="sf-download-item">
                <div className={`sf-download-badge is-${item.platform}`}>
                  <MaterialIcon
                    name={item.platform === 'youtube' ? 'smart_display' : 'photo_camera'}
                    filled
                    size={18}
                  />
                </div>
                <div className="sf-download-details">
                  <div className="sf-download-name">{item.title}</div>
                  <div className="sf-download-meta">
                    {item.format} · {item.size}
                  </div>
                </div>
                <span
                  className={`sf-download-status ${
                    item.status === 'Completed'
                      ? 'is-done'
                      : item.status === 'Failed'
                        ? 'is-failed'
                        : 'is-active'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
