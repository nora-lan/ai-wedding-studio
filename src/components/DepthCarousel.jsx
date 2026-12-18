import { useCallback, useEffect, useRef, useState } from 'react'

function normalizeStep(index, activeIndex, total, loop) {
  let diff = index - activeIndex
  if (loop && total > 0) {
    diff = ((diff % total) + total) % total
    if (diff > total - 1) diff -= total
  }
  return diff
}

export default function DepthCarousel({
  items = [],
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = 'right',
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  autoplay = false,
  autoplayDelay = 3600,
  loop = true,
  onItemClick,
}) {
  const total = items.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const dragRef = useRef({ active: false, startX: 0, moved: false })
  const videoRefs = useRef({})

  const goTo = useCallback(
    (nextIndex) => {
      if (total === 0) return
      if (loop) {
        setActiveIndex(((nextIndex % total) + total) % total)
      } else {
        setActiveIndex(Math.max(0, Math.min(total - 1, nextIndex)))
      }
    },
    [loop, total],
  )

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo])
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo])

  useEffect(() => {
    if (!autoplay || paused || total <= 1) return undefined
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (loop ? (prev + 1) % total : Math.min(total - 1, prev + 1)))
    }, autoplayDelay)
    return () => window.clearInterval(timer)
  }, [autoplay, autoplayDelay, loop, paused, total])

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

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = { active: true, startX: event.clientX, moved: false }
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return
    const delta = event.clientX - dragRef.current.startX
    if (Math.abs(delta) > 10) {
      dragRef.current.moved = true
    }
  }

  const handlePointerUp = (event) => {
    if (!dragRef.current.active) return
    const delta = event.clientX - dragRef.current.startX
    dragRef.current.active = false
    if (Math.abs(delta) > 42) {
      if (delta < 0) goNext()
      else goPrev()
    }
    window.setTimeout(() => {
      dragRef.current.moved = false
    }, 0)
  }

  const directionSign = tiltDirection === 'left' ? -1 : 1
  const rotateYBase = directionSign * -Math.abs(tilt)

  return (
    <div
      className="depth-carousel"
      style={{ perspective: `${perspective}px` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="depth-carousel-stage">
        {items.map((item, index) => {
          const rawStep = normalizeStep(index, activeIndex, total, loop)
          const isExiting = loop && total > visibleCards && rawStep === total - 1
          const step = isExiting ? -1 : rawStep
          const isVisible = step >= 0 && step < visibleCards
          const isActive = step === 0

          const translateX = isExiting
            ? -directionSign * spread * 1.4
            : directionSign * step * spread
          const translateZ = isExiting ? depth * 0.45 : -step * depth
          const rotateY = isActive ? rotateYBase * 0.28 : rotateYBase
          const scale = isExiting ? 1.04 : Math.max(0.68, 1 - step * falloff * 0.42)
          const opacity = isVisible ? Math.max(0.18, 1 - step * falloff) : 0
          const blurAmount = isActive
            ? 0
            : isVisible
              ? Math.min(blur, step * (blur / Math.max(1, visibleCards - 1)))
              : blur
          const zIndex = isVisible ? visibleCards - step + 2 : isExiting ? visibleCards + 3 : 0

          return (
            <article
              key={item.id || item.title || item.alt || index}
              className={`depth-card${isActive ? ' is-active' : ''}`}
              style={{
                transform: `translate3d(calc(-50% + ${translateX}px), -50%, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                filter: blurAmount > 0 ? `blur(${blurAmount.toFixed(2)}px)` : 'none',
                zIndex,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              onClick={() => {
                if (dragRef.current.moved) return
                if (isActive) {
                  onItemClick?.(item, index)
                } else {
                  goTo(index)
                }
              }}
            >
              <div className="depth-card-media">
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
                  <img src={item.image} alt={item.alt || item.title || ''} draggable="false" />
                )}
                <div className="depth-card-shade" />
                {item.duration && <span className="depth-card-duration">▶ {item.duration}</span>}
                {isActive && (
                  <span className="depth-card-play" aria-hidden="true">
                    <svg viewBox="0 0 12 12">
                      <path d="M3.5 2.2 9.5 6l-6 3.8V2.2Z" fill="currentColor" />
                    </svg>
                  </span>
                )}
              </div>

              {(item.label || item.title) && (
                <div className="depth-card-meta">
                  {item.label && <span>{item.label}</span>}
                  {item.title && <h3>{item.title}</h3>}
                </div>
              )}
            </article>
          )
        })}
      </div>

      {total > 1 && (
        <div className="depth-carousel-controls">
          <button type="button" className="depth-nav-btn" aria-label="上一个视频" onClick={goPrev}>
            ←
          </button>
          <div className="depth-dots" role="tablist" aria-label="切换视频">
            {items.map((item, idx) => (
              <button
                key={item.title || idx}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`切换到 ${item.title || `第 ${idx + 1} 个视频`}`}
                className={`depth-dot${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
          <button type="button" className="depth-nav-btn" aria-label="下一个视频" onClick={goNext}>
            →
          </button>
        </div>
      )}
    </div>
  )
}
