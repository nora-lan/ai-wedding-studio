import { useEffect, useRef, useState } from 'react'

const EASE_MAP = {
  'power1.inOut': 'cubic-bezier(0.37, 0, 0.63, 1)',
  'power2.inOut': 'cubic-bezier(0.45, 0, 0.55, 1)',
  'power2.out': 'cubic-bezier(0.25, 1, 0.5, 1)',
  'power3.inOut': 'cubic-bezier(0.65, 0, 0.35, 1)',
  'power3.out': 'cubic-bezier(0.22, 1, 0.36, 1)',
  'expo.out': 'cubic-bezier(0.16, 1, 0.3, 1)',
}

export default function AccordionGallery({
  items = [],
  defaultIndex = 0,
  expandRatio = 0.62,
  trigger = 'click',
  overlayColor = '#0b0b0c',
  duration = 0.35,
  ease = 'power2.inOut',
  tilt = 7,
  stagger = 0.03,
  height,
  aspectRatio,
  gap = 12,
  radius = 10,
  onItemClick,
}) {
  const safeDefault = Math.min(Math.max(0, defaultIndex), Math.max(0, items.length - 1))
  const [activeIndex, setActiveIndex] = useState(safeDefault)
  const videoRefs = useRef({})

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([idx, video]) => {
      if (!video) return
      if (Number(idx) === activeIndex) {
        video.play().catch(() => {})
      } else if (!video.paused) {
        video.pause()
      }
    })
  }, [activeIndex])

  const collapsedCount = Math.max(1, items.length - 1)
  const clampedExpand = Math.min(0.75, Math.max(0.28, expandRatio))
  const collapsedRatio = (1 - clampedExpand) / collapsedCount
  const activeGrow = clampedExpand / collapsedRatio
  const cssEase = EASE_MAP[ease] || ease

  let galleryAspectRatio
  if (aspectRatio) {
    const [w, h] = String(aspectRatio)
      .split('/')
      .map((value) => Number(value.trim()))
    if (w > 0 && h > 0) {
      galleryAspectRatio = `${(w / h / clampedExpand).toFixed(4)}`
    }
  }

  return (
    <div
      className="accordion-gallery"
      role="region"
      aria-label="AI 婚礼视频手风琴画廊"
      style={{
        height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
        aspectRatio: !height ? galleryAspectRatio : undefined,
        gap: `${gap}px`,
      }}
    >
      {items.map((item, index) => {
        const isActive = index === activeIndex
        const distance = Math.abs(index - activeIndex)
        const tiltDeg = isActive ? 0 : index < activeIndex ? tilt : -tilt
        const delaySec = Number((distance * stagger).toFixed(3))

        return (
          <article
            key={item.id || item.label || item.title || index}
            className={`accordion-panel${isActive ? ' is-active' : ''}`}
            style={{
              flexGrow: isActive ? activeGrow : 1,
              borderRadius: `${radius}px`,
              transform: tilt ? `rotateY(${tiltDeg}deg)` : undefined,
              transitionDuration: `${duration}s`,
              transitionTimingFunction: cssEase,
              transitionDelay: `${delaySec}s`,
            }}
            onMouseEnter={trigger === 'hover' ? () => setActiveIndex(index) : undefined}
            onFocus={trigger === 'hover' ? () => setActiveIndex(index) : undefined}
            onClick={() => {
              if (!isActive) {
                setActiveIndex(index)
                return
              }
              onItemClick?.(item, index)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                if (!isActive) setActiveIndex(index)
                else onItemClick?.(item, index)
              }
            }}
            tabIndex={0}
          >
            {item.video ? (
              <video
                ref={(node) => {
                  videoRefs.current[index] = node
                }}
                src={`${item.video}#t=0.5`}
                muted
                loop
                playsInline
                preload="metadata"
              />
            ) : (
              <img src={item.image} alt={item.label || item.title || ''} draggable="false" />
            )}

            <div
              className="accordion-overlay"
              style={{ '--accordion-overlay': overlayColor }}
              aria-hidden="true"
            />

            <span className="accordion-index">{String(index + 1).padStart(2, '0')}</span>

            {item.duration && <span className="accordion-duration">▶ {item.duration}</span>}

            <div className="accordion-collapsed-label" aria-hidden={isActive}>
              {item.label || item.title}
            </div>

            <div className="accordion-meta">
              {item.priceLabel && <span className="accordion-price">{item.priceLabel}</span>}
              <h3>{item.label || item.title}</h3>
              <span className="accordion-cta">再次点击查看报价 ↗</span>
            </div>
          </article>
        )
      })}
    </div>
  )
}
