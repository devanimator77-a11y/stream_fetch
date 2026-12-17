import { useState } from 'react'
import { FormatOptionRow } from '../components/FormatOptionRow'
import { MaterialIcon } from '../components/MaterialIcon'
import {
  FormatPlaceholderList,
  MediaPreviewPlaceholder,
} from '../components/MediaPlaceholders'
import { UrlFetcherCard } from '../components/UrlFetcherCard'
import { VideoPlayer } from '../components/VideoPlayer'
import {
  buildYouTubeFormatOptions,
  YOUTUBE_SUBTABS,
} from '../data/youtubePresets'
import {
  createJobId,
  extractYouTubeId,
  getYouTubeAssetDownloadUrl,
  getYouTubeAudioDownloadUrl,
  getYouTubeVideoDownloadUrl,
  inspectMedia,
  parseYouTubeUrl,
  triggerBrowserDownload,
} from '../services/api'

export function YouTubeScreen({ onStartTrackedJob, onRecordDownload }) {
  const [url, setUrl] = useState('')
  const [activeMedia, setActiveMedia] = useState(null)
  const [subTab, setSubTab] = useState('video')
  const [selectedFormatId, setSelectedFormatId] = useState('')
  const [includeSrt, setIncludeSrt] = useState(false)
  const [startSec, setStartSec] = useState('0')
  const [endSec, setEndSec] = useState('')
  const [isFetching, setIsFetching] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [statusTone, setStatusTone] = useState('neutral')

  const groupedFormats = buildYouTubeFormatOptions(activeMedia)
  const formatList = groupedFormats[subTab] || []
  const selectedFormat =
    formatList.find((item) => item.id === selectedFormatId) || formatList[0] || null

  const badgeText = activeMedia
    ? [
        activeMedia.durationFormatted,
        activeMedia.formats?.video?.[0]?.resolution,
        activeMedia.formats?.video?.[0]?.fps?.toUpperCase(),
      ]
        .filter(Boolean)
        .join(' · ') || 'Ready'
    : 'Awaiting URL'

  const metaLine = activeMedia
    ? [
        activeMedia.views,
        activeMedia.durationFormatted,
        activeMedia.publishedAt ? `Published ${activeMedia.publishedAt}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Views, duration, and publish details will appear here'

  const resolvedVideoId = extractYouTubeId(activeMedia?.url || url, activeMedia?.id)
  const thumbnailSrc = resolvedVideoId
    ? `https://i.ytimg.com/vi/${encodeURIComponent(resolvedVideoId)}/hqdefault.jpg`
    : ''

  const directStreamUrl =
    activeMedia?.streamUrl || activeMedia?.previewUrl || activeMedia?.videoUrl || ''

  const handleSelectSubTab = (tabId) => {
    setSubTab(tabId)
    const nextFormats = groupedFormats[tabId] || []
    const rec = nextFormats.find((f) => f.recommended) || nextFormats[0]
    setSelectedFormatId(rec ? rec.id : '')
  }

  const runInspect = async (targetUrl) => {
    const parsed = parseYouTubeUrl(targetUrl)
    if (!parsed.valid) {
      setStatusTone('error')
      setStatusMessage('Enter a valid youtube.com or youtu.be URL')
      return
    }

    setIsFetching(true)
    setStatusTone('neutral')
    setStatusMessage('Inspecting media metadata...')

    try {
      const data = await inspectMedia(parsed.url)
      if (data?.platform && data.platform !== 'youtube') {
        setStatusTone('error')
        setStatusMessage('This URL belongs to another platform. Switch tabs to inspect it.')
        return
      }

      const normalized = {
        ...data,
        url: parsed.url,
      }
      setActiveMedia(normalized)

      const nextGrouped = buildYouTubeFormatOptions(normalized)
      const rec =
        nextGrouped[subTab]?.find((f) => f.recommended) ||
        nextGrouped[subTab]?.[0] ||
        nextGrouped.video[0]
      setSelectedFormatId(rec ? rec.id : '')

      setStatusTone('success')
      setStatusMessage('Metadata loaded from localhost:3000')
    } catch (error) {
      setStatusTone('error')
      setStatusMessage(
        error?.message
          ? `Inspect failed (${error.message})`
          : 'Could not reach /api/media/inspect on localhost:3000',
      )
    } finally {
      setIsFetching(false)
    }
  }

  const handlePaste = async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText()
        if (text.trim()) {
          setUrl(text.trim())
          setStatusTone('neutral')
          setStatusMessage('Pasted URL from clipboard')
          return
        }
      }
    } catch {
      // Clipboard read may be blocked without permission
    }
    setStatusTone('error')
    setStatusMessage('Clipboard unavailable — paste URL manually into the input field')
  }

  const handleTriggerDownload = (format = selectedFormat) => {
    if (!format || !activeMedia) return
    const targetUrl = url.trim()
    if (!targetUrl) return

    if (format.kind === 'asset') {
      const assetHref = getYouTubeAssetDownloadUrl({
        url: targetUrl,
        type: format.assetType,
        variant: format.variant,
        lang: format.lang,
      })
      triggerBrowserDownload(assetHref)
      onRecordDownload?.({
        platform: 'youtube',
        title: activeMedia.title,
        format: format.title,
        size: format.size,
        status: 'Completed',
      })
      setStatusTone('success')
      setStatusMessage(`Started download: ${format.title}`)
      return
    }

    const jobId = createJobId()
    const downloadHref =
      format.kind === 'audio'
        ? getYouTubeAudioDownloadUrl({
            url: targetUrl,
            format: format.audioFormat,
            bitrate: format.bitrate,
            startSec,
            endSec,
            jobId,
          })
        : getYouTubeVideoDownloadUrl({
            url: targetUrl,
            quality: format.quality,
            jobId,
          })

    onStartTrackedJob?.({
      jobId,
      platform: 'youtube',
      title: activeMedia.title,
      format: `${format.title}${format.kind === 'video' && includeSrt ? ' + SRT' : ''}`,
      size: format.size,
      initialStage:
        format.kind === 'audio'
          ? 'Extracting audio stream...'
          : 'Starting YouTube stream muxing...',
    })

    triggerBrowserDownload(downloadHref)

    if (format.kind === 'video' && includeSrt) {
      const srtHref = getYouTubeAssetDownloadUrl({
        url: targetUrl,
        type: 'subtitle',
        variant: 'srt',
        lang: activeMedia.formats?.subtitles?.[0] || 'en',
      })
      triggerBrowserDownload(srtHref)
    }

    setStatusTone('success')
    setStatusMessage(`Streaming ${format.title}...`)
  }

  const handleDownloadCover = () => {
    if (!activeMedia) return
    const targetUrl = url.trim()
    if (!targetUrl) return
    const coverHref = getYouTubeAssetDownloadUrl({
      url: targetUrl,
      type: 'thumbnail',
      variant: 'maxresdefault',
    })
    triggerBrowserDownload(coverHref)
    onRecordDownload?.({
      platform: 'youtube',
      title: activeMedia.title,
      format: 'Max Resolution Cover (JPG)',
      size: 'JPG',
      status: 'Completed',
    })
    setStatusTone('success')
    setStatusMessage('Downloading cover image (maxresdefault.jpg)...')
  }

  return (
    <div className="sf-screen sf-screen-youtube">
      <UrlFetcherCard
        platform="youtube"
        title="YouTube Video & Audio Downloader"
        subtitle="Download any YouTube video, audio track, or thumbnail in high quality"
        url={url}
        onUrlChange={setUrl}
        onPaste={handlePaste}
        onFetch={() => runInspect(url)}
        isFetching={isFetching}
        hintText="Paste any YouTube watch, Shorts, or live URL and click Fetch Content"
        statusMessage={statusMessage}
        statusTone={statusTone}
      />

      <div className="sf-workspace-grid">
        <section className="sf-card sf-preview-card">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Video Preview</h2>
            <span className="sf-meta-pill">{badgeText}</span>
          </div>

          {activeMedia ? (
            <VideoPlayer
              key={resolvedVideoId || activeMedia.url || url}
              mediaUrl={activeMedia.url || url}
              videoId={resolvedVideoId}
              directStreamUrl={directStreamUrl}
              posterUrl={thumbnailSrc}
              title={activeMedia.title}
              durationLabel={activeMedia.durationFormatted || '0:00'}
            />
          ) : (
            <div className="sf-yt-player sf-player-empty">
              <MediaPreviewPlaceholder
                platform="youtube"
                message="Enter a YouTube link above to inspect video metadata and play the fetched video."
              />
            </div>
          )}

          <div className="sf-media-details">
            <h3 className={`sf-media-title ${!activeMedia ? 'is-placeholder' : ''}`}>
              {activeMedia ? activeMedia.title : 'Video title placeholder'}
            </h3>
            <div className={`sf-channel-row ${!activeMedia ? 'is-placeholder' : ''}`}>
              <span>{activeMedia ? activeMedia.channel : 'Channel name'}</span>
              {activeMedia?.verified && (
                <MaterialIcon
                  name="check_circle"
                  filled
                  size={15}
                  className="sf-verified-icon"
                />
              )}
            </div>
            <p className="sf-media-submeta">{metaLine}</p>
          </div>

          <div className="sf-quick-actions-row">
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!activeMedia}
              onClick={() => handleSelectSubTab('audio')}
            >
              <MaterialIcon name="music_note" size={16} />
              <span>Extract Audio</span>
            </button>
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!activeMedia}
              onClick={() => handleSelectSubTab('subtitles')}
            >
              <MaterialIcon name="subtitles" size={16} />
              <span>View Subtitles</span>
            </button>
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!activeMedia}
              onClick={handleDownloadCover}
            >
              <MaterialIcon name="image" size={16} />
              <span>Download Cover Image</span>
            </button>
          </div>
        </section>

        <section className="sf-card sf-formats-card">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Download Formats</h2>
          </div>

          <div className="sf-subtabs sf-subtabs-youtube" role="tablist">
            {YOUTUBE_SUBTABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={subTab === tab.id}
                className={`sf-subtab-btn ${subTab === tab.id ? 'is-active' : ''}`}
                onClick={() => handleSelectSubTab(tab.id)}
              >
                <MaterialIcon name={tab.icon} size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {activeMedia && formatList.length > 0 ? (
            <div className="sf-formats-list">
              {formatList.map((option) => (
                <FormatOptionRow
                  key={option.id}
                  option={option}
                  platform="youtube"
                  selected={selectedFormat?.id === option.id}
                  onSelect={(opt) => setSelectedFormatId(opt.id)}
                  onQuickDownload={handleTriggerDownload}
                />
              ))}
            </div>
          ) : (
            <FormatPlaceholderList rows={4} platform="youtube" />
          )}

          {subTab === 'audio' && (
            <div className="sf-trimmer-box">
              <div className="sf-trimmer-header">
                <MaterialIcon name="content_cut" size={16} />
                <span>Clip Trimmer (optional seconds)</span>
              </div>
              <div className="sf-trimmer-fields">
                <label className="sf-trimmer-field">
                  <span>Start (s)</span>
                  <input
                    type="number"
                    min="0"
                    max={activeMedia?.durationSeconds || undefined}
                    value={startSec}
                    disabled={!activeMedia}
                    onChange={(e) => setStartSec(e.target.value)}
                  />
                </label>
                <label className="sf-trimmer-field">
                  <span>End (s)</span>
                  <input
                    type="number"
                    min="0"
                    max={activeMedia?.durationSeconds || undefined}
                    placeholder={
                      activeMedia?.durationSeconds
                        ? String(activeMedia.durationSeconds)
                        : 'Optional'
                    }
                    value={endSec}
                    disabled={!activeMedia}
                    onChange={(e) => setEndSec(e.target.value)}
                  />
                </label>
              </div>
            </div>
          )}

          <button
            type="button"
            className="sf-primary-cta sf-cta-youtube"
            disabled={!activeMedia || !selectedFormat}
            onClick={() => handleTriggerDownload(selectedFormat)}
          >
            <MaterialIcon name="download" size={19} />
            <span>
              {selectedFormat
                ? `Download Selected (${selectedFormat.shortLabel})`
                : 'Fetch a video URL to enable download'}
            </span>
          </button>

          <label className="sf-checkbox-row">
            <input
              type="checkbox"
              checked={includeSrt}
              disabled={!activeMedia}
              onChange={(e) => setIncludeSrt(e.target.checked)}
            />
            <span>Include Auto-Generated Subtitles (SRT)</span>
          </label>
        </section>
      </div>
    </div>
  )
}
