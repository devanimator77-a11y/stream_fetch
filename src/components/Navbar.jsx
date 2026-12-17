import { MaterialIcon } from './MaterialIcon'

export function Navbar({
  activeTab,
  onTabChange,
  downloadsCount,
  onOpenDownloads,
  onOpenHelp,
  darkMode,
  onToggleTheme,
}) {
  return (
    <header className="sf-navbar">
      <div className="sf-navbar-inner">
        <div className="sf-brand">
          <div className="sf-brand-logo" aria-hidden="true">
            <MaterialIcon name="play_arrow" filled size={22} />
          </div>
          <div className="sf-brand-text">
            <span className="sf-brand-name">StreamFetch</span>
            <span className="sf-brand-tagline">Universal Media Downloader</span>
          </div>
        </div>

        <nav className="sf-tab-switcher" aria-label="Platform tabs">
          <button
            type="button"
            className={`sf-tab-btn ${activeTab === 'youtube' ? 'is-active is-youtube' : ''}`}
            onClick={() => onTabChange('youtube')}
          >
            <MaterialIcon
              name="smart_display"
              filled={activeTab === 'youtube'}
              size={18}
            />
            <span>YouTube</span>
          </button>

          <button
            type="button"
            className={`sf-tab-btn ${activeTab === 'instagram' ? 'is-active is-instagram' : ''}`}
            onClick={() => onTabChange('instagram')}
          >
            <MaterialIcon
              name="photo_camera"
              filled={activeTab === 'instagram'}
              size={18}
            />
            <span>Instagram</span>
          </button>
        </nav>

        <div className="sf-navbar-actions">
          <button
            type="button"
            className="sf-downloads-pill"
            onClick={onOpenDownloads}
          >
            <MaterialIcon name="download" size={18} />
            <span>Downloads</span>
            <span className="sf-count-badge">{downloadsCount}</span>
          </button>

          <button
            type="button"
            className="sf-icon-circle"
            aria-label="Help and backend info"
            onClick={onOpenHelp}
          >
            <MaterialIcon name="help" size={19} />
          </button>

          <div className="sf-user-theme-pill">
            <button
              type="button"
              className="sf-pill-icon-btn"
              aria-label="Account"
            >
              <MaterialIcon name="person" size={18} />
            </button>
            <span className="sf-pill-divider" aria-hidden="true" />
            <button
              type="button"
              className="sf-pill-icon-btn"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={onToggleTheme}
            >
              <MaterialIcon name={darkMode ? 'dark_mode' : 'light_mode'} size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
