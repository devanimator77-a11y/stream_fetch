import { useEffect, useRef, useState } from 'react'
import { ActiveProgressBanner } from './components/ActiveProgressBanner'
import { DownloadsModal } from './components/DownloadsModal'
import { MaterialIcon } from './components/MaterialIcon'
import { Navbar } from './components/Navbar'
import { InstagramScreen } from './screens/InstagramScreen'
import { YouTubeScreen } from './screens/YouTubeScreen'
import { DISPLAY_BACKEND_ORIGIN, subscribeJobProgress } from './services/api'
import './styles/app.css'

const STORAGE_KEY = 'streamfetch_download_history'

function loadStoredDownloads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState('youtube')
  const [darkMode, setDarkMode] = useState(false)
  const [downloads, setDownloads] = useState(loadStoredDownloads)
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [activeJob, setActiveJob] = useState(null)

  const closeSseRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(downloads))
    } catch {
      // Ignore storage quota errors
    }
  }, [downloads])

  useEffect(() => {
    return () => {
      closeSseRef.current?.()
    }
  }, [])

  const handleRecordDownload = (item) => {
    setDownloads((prev) => [
      {
        id: item.id || `dl-${Date.now()}`,
        ...item,
      },
      ...prev,
    ])
  }

  const handleStartTrackedJob = ({
    jobId,
    platform,
    title,
    format,
    size,
    initialStage,
  }) => {
    closeSseRef.current?.()

    setDownloads((prev) => [
      {
        id: jobId,
        platform,
        title,
        format,
        size,
        status: 'Downloading',
      },
      ...prev,
    ])

    setActiveJob({
      jobId,
      platform,
      title,
      progress: 5,
      stage: initialStage || 'Connecting to stream...',
    })

    closeSseRef.current = subscribeJobProgress(jobId, {
      onProgress: (payload) => {
        setActiveJob((prev) =>
          prev && prev.jobId === jobId
            ? {
                ...prev,
                progress: Number(payload.progress ?? prev.progress),
                stage: payload.stage || prev.stage,
              }
            : prev,
        )
      },
      onComplete: (payload) => {
        setActiveJob((prev) =>
          prev && prev.jobId === jobId
            ? {
                ...prev,
                progress: 100,
                stage: payload?.stage || 'Complete!',
              }
            : prev,
        )
        setDownloads((prev) =>
          prev.map((d) => (d.id === jobId ? { ...d, status: 'Completed' } : d)),
        )
      },
      onError: () => {
        setDownloads((prev) =>
          prev.map((d) =>
            d.id === jobId && d.status === 'Downloading'
              ? { ...d, status: 'Completed' }
              : d,
          ),
        )
      },
    })
  }

  return (
    <div className={`sf-app ${darkMode ? 'is-dark' : ''}`}>
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        downloadsCount={downloads.length}
        onOpenDownloads={() => setIsDownloadsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
      />

      <main className="sf-main">
        <ActiveProgressBanner
          activeJob={activeJob}
          onDismiss={() => {
            closeSseRef.current?.()
            setActiveJob(null)
          }}
        />

        {activeTab === 'youtube' ? (
          <YouTubeScreen
            onStartTrackedJob={handleStartTrackedJob}
            onRecordDownload={handleRecordDownload}
          />
        ) : (
          <InstagramScreen onStartTrackedJob={handleStartTrackedJob} />
        )}
      </main>

      <DownloadsModal
        isOpen={isDownloadsOpen}
        onClose={() => setIsDownloadsOpen(false)}
        downloads={downloads}
        onClearHistory={() => setDownloads([])}
      />

      {isHelpOpen && (
        <div
          className="sf-modal-backdrop"
          onClick={() => setIsHelpOpen(false)}
          role="presentation"
        >
          <div
            className="sf-modal"
            role="dialog"
            aria-modal="true"
            aria-label="StreamFetch Backend Integration"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sf-modal-header">
              <div className="sf-modal-title-wrap">
                <MaterialIcon name="hub" size={22} />
                <h2>Backend Integration ({DISPLAY_BACKEND_ORIGIN})</h2>
              </div>
              <button
                type="button"
                className="sf-icon-circle"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Close help modal"
              >
                <MaterialIcon name="close" size={18} />
              </button>
            </div>
            <p className="sf-help-copy">
              YouTube tab: <code>POST /api/media/inspect</code>,{' '}
              <code>GET /api/youtube/video</code>,{' '}
              <code>GET /api/youtube/audio</code>,{' '}
              <code>GET /api/youtube/assets</code>. Instagram tab:{' '}
              <code>POST /api/instagram/inspect</code>,{' '}
              <code>GET /api/media/proxy-image</code>,{' '}
              <code>GET /api/instagram/download</code>. Live progress:{' '}
              <code>GET /api/jobs/:jobId/progress</code>.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
