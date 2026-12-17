import { MaterialIcon } from './MaterialIcon'

export function ActiveProgressBanner({ activeJob, onDismiss }) {
  if (!activeJob) return null

  const progress = Math.min(100, Math.max(0, Number(activeJob.progress) || 0))
  const isComplete = progress >= 100

  return (
    <div
      className={`sf-progress-banner is-${activeJob.platform} ${isComplete ? 'is-complete' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="sf-progress-top">
        <div className="sf-progress-title-row">
          <MaterialIcon
            name={isComplete ? 'check_circle' : 'downloading'}
            filled={isComplete}
            size={19}
          />
          <span className="sf-progress-title">{activeJob.title}</span>
          <span className="sf-progress-stage">{activeJob.stage}</span>
        </div>

        <div className="sf-progress-right">
          <span className="sf-progress-pct">{progress}%</span>
          <button
            type="button"
            className="sf-progress-close"
            onClick={onDismiss}
            aria-label="Dismiss progress banner"
          >
            <MaterialIcon name="close" size={16} />
          </button>
        </div>
      </div>

      <div className="sf-progress-track">
        <div
          className={`sf-progress-bar is-${activeJob.platform}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
