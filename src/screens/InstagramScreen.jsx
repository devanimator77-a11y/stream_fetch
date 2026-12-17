import { useState } from 'react'
import { FormatOptionRow } from '../components/FormatOptionRow'
import { InstagramPlayer } from '../components/InstagramPlayer'
import { MaterialIcon } from '../components/MaterialIcon'
import {
  FormatPlaceholderList,
  MediaPreviewPlaceholder,
} from '../components/MediaPlaceholders'
import { UrlFetcherCard } from '../components/UrlFetcherCard'
import {
  buildInstagramFormatOptions,
  INSTAGRAM_SUBTABS,
} from '../data/instagramPresets'
import {
  createJobId,
  getInstagramDownloadUrl,
  getProxiedImageUrl,
  inspectInstagram,
  parseInstagramUrl,
  triggerBrowserDownload,
} from '../services/api'

function normalizeSlide(slide, index) {
  if (typeof slide === 'string') {
    return {
      id: `slide-${index}`,
      index,
      mediaType: 'image',
      imageUrl: getProxiedImageUrl(slide),
      rawMediaUrl: '',
      label: `Slide ${index + 1}`,
      resolution: '',
      sizeMB: null,
    }
  }

  const rawImg = slide?.image || slide?.thumbnail || slide?.imageUrl || slide?.url || ''
  const mediaType = slide?.mediaType || slide?.type || 'image'

  return {
    id: slide?.id || `slide-${index}`,
    index,
    mediaType,
    imageUrl: getProxiedImageUrl(rawImg),
    rawMediaUrl: slide?.rawMediaUrl || '',
    label: slide?.label || `Slide ${index + 1}`,
    resolution: slide?.resolution || '',
    sizeMB: slide?.sizeMB ?? null,
  }
}

export function InstagramScreen({ onStartTrackedJob }) {
  const [url, setUrl] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [igData, setIgData] = useState(null)
  const [subTab, setSubTab] = useState('reels')
  const [selectedFormatId, setSelectedFormatId] = useState('ig-1080')
  const [igSlideIndex, setIgSlideIndex] = useState(0)
  const [saveCaption, setSaveCaption] = useState(false)
  const [showCaptionBox, setShowCaptionBox] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [statusTone, setStatusTone] = useState('neutral')
  const [failedSlides, setFailedSlides] = useState({})

  const slides = (igData?.slides || []).map(normalizeSlide)
  const safeSlideIndex = slides.length > 0 ? Math.min(igSlideIndex, slides.length - 1) : 0
  const currentIgSlide = slides[safeSlideIndex] || null

  const groupedFormats = buildInstagramFormatOptions(igData, safeSlideIndex, currentIgSlide)
  const formatList = groupedFormats[subTab] || []
  const selectedFormat =
    formatList.find((item) => item.id === selectedFormatId) || formatList[0] || null

  const directVideoUrl =
    currentIgSlide?.mediaType === 'video' && currentIgSlide?.rawMediaUrl
      ? currentIgSlide.rawMediaUrl
      : igData?.streamUrl || igData?.videoUrl || ''

  const activePreviewUrl = igData?.url || previewUrl

  const badgeText = igData
    ? [
        igData.typeLabel ||
          (igData.type ? igData.type.charAt(0).toUpperCase() + igData.type.slice(1) : 'Media'),
        igData.aspectTag || null,
        igData.durationFormatted || (slides.length > 1 ? `${slides.length} Slides` : null),
        igData.likes ? `${igData.likes} Likes` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : previewUrl
      ? 'Embed Preview'
      : 'Awaiting URL'

  const metaLine = igData
    ? [
        currentIgSlide?.label,
        currentIgSlide?.resolution || igData.dimensions,
        igData.postedAt || igData.publishedAt ? `Posted ${igData.postedAt || igData.publishedAt}` : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Metadata loaded'
    : 'Creator handle, resolution, and post details will appear here'

  const handleSelectSubTab = (tabId) => {
    setSubTab(tabId)
    const nextFormats = groupedFormats[tabId] || []
    if (nextFormats[0]) {
      setSelectedFormatId(nextFormats[0].id)
    }
  }

  const runInspect = async (targetUrl) => {
    const parsed = parseInstagramUrl(targetUrl)
    if (!parsed.valid) {
      setStatusTone('error')
      setStatusMessage(
        'Enter a valid instagram.com URL (/reel/, /p/, /tv/, or /stories/)',
      )
      return
    }

    setPreviewUrl(parsed.url)
    setIsFetching(true)
    setStatusTone('neutral')
    setStatusMessage('Inspecting Instagram post via /api/instagram/inspect...')

    try {
      const data = await inspectInstagram(parsed.url)
      const normalized = {
        ...data,
        url: data.url || parsed.url,
        title:
          data.title ||
          `${data.typeLabel || 'Instagram Post'} by ${data.handle || '@creator'}`,
      }

      setIgData(normalized)
      setIgSlideIndex(0)
      setFailedSlides({})

      const nextSubTab =
        normalized.type === 'carousel' || normalized.type === 'photo'
          ? 'photos'
          : normalized.type === 'story'
            ? 'audio'
            : 'reels'

      setSubTab(nextSubTab)
      const nextFormats = buildInstagramFormatOptions(normalized, 0, normalized.slides?.[0])
      if (nextFormats[nextSubTab]?.[0]) {
        setSelectedFormatId(nextFormats[nextSubTab][0].id)
      }

      setStatusTone('success')
      setStatusMessage('Instagram metadata loaded from localhost:3000')
    } catch (error) {
      setStatusTone('error')
      setStatusMessage(
        error?.message
          ? `Inspect failed (${error.message})`
          : 'Could not reach POST /api/instagram/inspect on localhost:3000',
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

  const handleTriggerDownload = (formatOption = selectedFormat) => {
    if (!formatOption || !igData) return
    const targetUrl = igData.url || url.trim()
    if (!targetUrl) return

    const jobId = createJobId()
    const downloadHref = getInstagramDownloadUrl({
      url: targetUrl,
      mode: formatOption.mode || 'single',
      quality: formatOption.quality,
      format: formatOption.format,
      slideIndex: safeSlideIndex,
      includeCaption: saveCaption,
      jobId,
    })

    onStartTrackedJob?.({
      jobId,
      platform: 'instagram',
      title: igData.title,
      format: `${formatOption.title}${saveCaption ? ' + caption.txt' : ''}`,
      size: formatOption.size,
      initialStage:
        formatOption.mode === 'zip'
          ? 'Packaging carousel slides into ZIP...'
          : formatOption.mode === 'audio'
            ? 'Extracting Reel audio (MP3)...'
            : 'Preparing Instagram download...',
    })

    triggerBrowserDownload(downloadHref)
    setStatusTone('success')
    setStatusMessage(`Streaming ${formatOption.title}...`)
  }

  return (
    <div className="sf-screen sf-screen-instagram">
      <UrlFetcherCard
        platform="instagram"
        title="Instagram Content Downloader"
        subtitle="Download Reels, Photos, Carousel Posts, and Stories in full resolution"
        url={url}
        onUrlChange={setUrl}
        onPaste={handlePaste}
        onFetch={() => runInspect(url)}
        isFetching={isFetching}
        hintText="Paste an instagram.com /reel/, /p/, /tv/, or /stories/ URL and click Fetch Content"
        statusMessage={statusMessage}
        statusTone={statusTone}
      />

      <div className="sf-workspace-grid">
        <section className="sf-card sf-preview-card">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Media Preview</h2>
            <span className="sf-meta-pill">{badgeText}</span>
          </div>

          {activePreviewUrl ? (
            <InstagramPlayer
              key={`${igData?.id || activePreviewUrl}-${safeSlideIndex}`}
              mediaUrl={activePreviewUrl}
              directVideoUrl={directVideoUrl}
              posterUrl={
                currentIgSlide?.imageUrl && !failedSlides[safeSlideIndex]
                  ? currentIgSlide.imageUrl
                  : ''
              }
              title={igData?.title || 'Instagram media preview'}
              handle={igData?.handle || ''}
              verified={Boolean(igData?.verified)}
              durationLabel={
                igData?.durationFormatted || currentIgSlide?.label || 'Preview'
              }
              slidesCount={slides.length}
              slideIndex={safeSlideIndex}
              onPrevSlide={() => setIgSlideIndex((prev) => Math.max(0, prev - 1))}
              onNextSlide={() =>
                setIgSlideIndex((prev) => Math.min(slides.length - 1, prev + 1))
              }
            />
          ) : (
            <div className="sf-yt-player sf-player-empty">
              <MediaPreviewPlaceholder
                platform="instagram"
                message="Enter an Instagram link above to preview Reels, photos, carousels, or stories."
              />
            </div>
          )}

          {slides.length > 1 && (
            <div className="sf-ig-slides-strip" aria-label="Carousel slides">
              {slides.map((slide) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`sf-ig-slide-thumb ${
                    safeSlideIndex === slide.index ? 'is-active' : ''
                  }`}
                  onClick={() => setIgSlideIndex(slide.index)}
                  title={slide.label}
                >
                  {slide.imageUrl && !failedSlides[slide.index] ? (
                    <img
                      src={slide.imageUrl}
                      alt={slide.label}
                      onError={() =>
                        setFailedSlides((prev) => ({
                          ...prev,
                          [slide.index]: true,
                        }))
                      }
                    />
                  ) : (
                    <span>{slide.index + 1}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="sf-media-details">
            <h3 className={`sf-media-title ${!igData ? 'is-placeholder' : ''}`}>
              {igData ? igData.title : 'Instagram media title placeholder'}
            </h3>
            <div className={`sf-channel-row ${!igData ? 'is-placeholder' : ''}`}>
              <span>{igData ? igData.handle || '@creator' : '@handle'}</span>
              {igData?.verified && (
                <MaterialIcon
                  name="check_circle"
                  filled
                  size={15}
                  className="sf-verified-icon"
                />
              )}
            </div>
            <p className="sf-media-submeta">{metaLine}</p>
            {showCaptionBox && igData?.caption && (
              <p className="sf-caption-expanded">{igData.caption}</p>
            )}
          </div>

          <div className="sf-quick-actions-row">
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!igData}
              onClick={() =>
                handleTriggerDownload({
                  id: 'ig-cover-quick',
                  mode: 'single',
                  format: 'jpg',
                  title: `Slide #${safeSlideIndex + 1} Cover (JPG)`,
                  size: 'JPG',
                })
              }
            >
              <MaterialIcon name="image" size={16} />
              <span>Download Slide Cover</span>
            </button>
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!igData}
              onClick={() =>
                handleTriggerDownload({
                  id: 'ig-audio-quick',
                  mode: 'audio',
                  format: 'mp3',
                  title: 'Reel Audio Track (MP3)',
                  size: 'MP3',
                })
              }
            >
              <MaterialIcon name="music_note" size={16} />
              <span>Extract Audio Track</span>
            </button>
            <button
              type="button"
              className="sf-secondary-pill"
              disabled={!igData}
              onClick={() => setShowCaptionBox((prev) => !prev)}
            >
              <MaterialIcon name="notes" size={16} />
              <span>View Caption &amp; Hashtags</span>
            </button>
          </div>
        </section>

        <section className="sf-card sf-formats-card">
          <div className="sf-card-header">
            <h2 className="sf-card-title">Download Formats</h2>
          </div>

          <div className="sf-subtabs sf-subtabs-instagram" role="tablist">
            {INSTAGRAM_SUBTABS.map((tab) => (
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

          {igData && formatList.length > 0 ? (
            <div className="sf-formats-list">
              {formatList.map((option) => (
                <FormatOptionRow
                  key={option.id}
                  option={option}
                  platform="instagram"
                  selected={selectedFormat?.id === option.id}
                  onSelect={(opt) => setSelectedFormatId(opt.id)}
                  onQuickDownload={handleTriggerDownload}
                />
              ))}
            </div>
          ) : (
            <FormatPlaceholderList rows={4} platform="instagram" />
          )}

          <button
            type="button"
            className="sf-primary-cta sf-cta-instagram"
            disabled={!igData || !selectedFormat}
            onClick={() => handleTriggerDownload(selectedFormat)}
          >
            <MaterialIcon name="download" size={19} />
            <span>
              {igData && selectedFormat
                ? selectedFormat.ctaLabel
                : 'Fetch an Instagram URL to enable download'}
            </span>
          </button>

          <label className="sf-checkbox-row">
            <input
              type="checkbox"
              checked={saveCaption}
              disabled={!igData}
              onChange={(e) => setSaveCaption(e.target.checked)}
            />
            <span>Save with Original Caption (.txt)</span>
          </label>
        </section>
      </div>
    </div>
  )
}
