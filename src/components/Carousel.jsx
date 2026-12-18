import { useCallback, useEffect, useRef, useState } from 'react'
import './Carousel.css'

const GAP = 16
const SPRING_TRANSITION = 'transform 0.44s cubic-bezier(0.22, 1, 0.36, 1)'
const SLIDE_TRANSITION =
  'transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.44s cubic-bezier(0.22, 1, 0.36, 1)'

export default function Carousel({
  items = [],
  baseWidth = 300,
  aspectRatio = 1.25,
  effect = 'tilt',
  indicator = 'dots',
  frame = true,
  arrows = false,
  loop = false,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = false,
  theme = 'dark',
  onItemClick,
}) {
  const total = items.length
  const [currentIndex, setCurrentIndex] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [measuredWidth, setMeasuredWidth] = useState(
    typeof baseWidth === 'number' ? baseWidth : 280,
  )

  const shellRef = useRef(null)
  const viewportRef = useRef(null)
  const videoRefs = useRef({})
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    lockedAxis: null,
    didSwipe: false,
  })

  useEffect(() => {
    const el = shellRef.current
    if (!el) return undefined

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0) {
        setMeasuredWidth(rect.width)
      }
    }

    updateSize()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize)
      return () => window.removeEventListener('resize', updateSize)
    }

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width
      if (width && width > 0) {
        setMeasuredWidth(width)
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const framePadding = frame ? (measuredWidth < 280 ? 7 : 9) : 0
  const itemWidth = Math.max(140, Math.round(measuredWidth - framePadding * 2))
  const itemHeight = Math.round(itemWidth / (aspectRatio || 1.25))
  const trackStep = itemWidth + GAP

  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0

  const goTo = useCallback(
    (next) => {
      if (total <= 0) return
      if (loop) {
        setCurrentIndex(((next % total) + total) % total)
      } else {
        setCurrentIndex(Math.max(0, Math.min(total - 1, next)))
      }
    },
    [loop, total],
  )

  const step = useCallback(
    (delta) => {
      goTo(safeIndex + delta)
    },
    [goTo, safeIndex],
  )

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([idx, video]) => {
      if (!video) return
      const isCenter = Number(idx) === safeIndex
      video.muted = !soundOn || !isCenter
      if (isCenter) {
        video.play().catch(() => {})
      } else if (!video.paused) {
        video.pause()
      }
    })
  }, [safeIndex, soundOn, total])

  useEffect(() => {
    if (!autoplay || total <= 1) return undefined
    if (pauseOnHover && isHovered) return undefined
    if (isDragging) return undefined

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= total - 1) return loop ? 0 : prev
        return prev + 1
      })
    }, autoplayDelay)

    return () => window.clearInterval(timer)
  }, [autoplay, autoplayDelay, isDragging, isHovered, loop, pauseOnHover, total])

  const handlePointerDown = (event) => {
    if (total <= 1) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      startTime: performance.now(),
      lockedAxis: null,
      didSwipe: false,
    }
    setIsDragging(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const g = dragRef.current
    if (!g.active) return

    const dx = event.clientX - g.startX
    const dy = event.clientY - g.startY
    g.lastX = event.clientX

    if (!g.lockedAxis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      g.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    }

    if (g.lockedAxis !== 'x') return

    let offset = dx
    if (!loop) {
      if ((safeIndex === 0 && dx > 0) || (safeIndex === total - 1 && dx < 0)) {
        offset = dx * 0.28
      }
    }
    if (Math.abs(dx) > 8) {
      g.didSwipe = true
    }
    setDragOffset(offset)
  }

  const finishDrag = (event) => {
    const g = dragRef.current
    if (!g.active) return

    const dx = g.lastX - g.startX
    const dt = Math.max(16, performance.now() - g.startTime)
    const velocity = dx / dt
    const wasHorizontal = g.lockedAxis === 'x'

    g.active = false
    g.lockedAxis = null
    if (event?.currentTarget && g.pointerId != null) {
      try {
        event.currentTarget.releasePointerCapture(g.pointerId)
      } catch {
        // Ignore if pointer capture was already released
      }
    }

    setIsDragging(false)
    setDragOffset(0)

    if (!wasHorizontal) return
    const distanceThreshold = itemWidth * 0.2
    if (Math.abs(dx) > distanceThreshold || (Math.abs(dx) > 20 && Math.abs(velocity) > 0.35)) {
      step(dx < 0 ? 1 : -1)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    }
  }

  const dragProgress = trackStep > 0 ? dragOffset / trackStep : 0
  const trackX = -(safeIndex * trackStep) + dragOffset

  const getSlideStyle = (index) => {
    const delta = index - safeIndex + dragProgress
    const absDelta = Math.abs(delta)

    if (effect === 'tilt') {
      const clamped = Math.max(-1.5, Math.min(1.5, delta))
      const rotateY = -clamped * 24
      const scale = 1 - Math.min(absDelta, 1) * 0.08
      const opacity = 1 - Math.min(absDelta, 1.2) * 0.28
      return {
        transform: `rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        opacity: Math.max(0.55, opacity),
      }
    }

    if (effect === 'scale') {
      const scale = 1 - Math.min(absDelta, 1) * 0.14
      const opacity = 1 - Math.min(absDelta, 1) * 0.35
      return {
        transform: `scale(${scale.toFixed(3)})`,
        opacity: Math.max(0.5, opacity),
      }
    }

    if (effect === 'fade') {
      return {
        opacity: Math.max(0.15, 1 - Math.min(absDelta, 1)),
      }
    }

    if (effect === 'cube') {
      const clamped = Math.max(-1, Math.min(1, delta))
      return {
        transform: `rotateY(${(-clamped * 45).toFixed(2)}deg)`,
        opacity: Math.max(0.35, 1 - Math.min(absDelta, 1) * 0.5),
      }
    }

    return {}
  }

  if (total === 0) return null

  return (
    <div
      ref={shellRef}
      className={`rb-carousel-shell${theme === 'light' ? ' is-light' : ' is-dark'}${frame ? ' has-frame' : ''}`}
      style={{
        width: typeof baseWidth === 'number' ? `min(100%, ${baseWidth}px)` : baseWidth,
        '--rb-frame-pad': `${framePadding}px`,
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="作品集轮播"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => pauseOnHover && setIsHovered(true)}
      onMouseLeave={() => pauseOnHover && setIsHovered(false)}
    >
      <div
        ref={viewportRef}
        className={`rb-carousel-viewport${isDragging ? ' is-dragging' : ''}`}
        style={{ width: `${itemWidth}px`, height: `${itemHeight}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div
          className="rb-carousel-track"
          style={{
            gap: `${GAP}px`,
            transform: `translate3d(${trackX.toFixed(1)}px, 0, 0)`,
            transition: isDragging ? 'none' : SPRING_TRANSITION,
          }}
        >
          {items.map((item, index) => {
            const isActive = index === safeIndex
            const dynamicStyle = getSlideStyle(index)

            return (
              <article
                key={item.id ?? item.title ?? index}
                className={`rb-carousel-slide${isActive ? ' is-active' : ''}`}
                style={{
                  width: `${itemWidth}px`,
                  height: `${itemHeight}px`,
                  transition: isDragging ? 'none' : SLIDE_TRANSITION,
                  ...dynamicStyle,
                }}
                onClick={() => {
                  if (dragRef.current.didSwipe) return
                  if (!isActive) {
                    goTo(index)
                    return
                  }
                  onItemClick?.(item, index)
                }}
              >
                <div className="rb-carousel-media">
                  {item.video ? (
                    <video
                      ref={(node) => {
                        videoRefs.current[index] = node
                      }}
                      className="rb-carousel-video"
                      src={item.video}
                      poster={item.image}
                      muted={!soundOn || !isActive}
                      loop
                      playsInline
                      preload="metadata"
                      onLoadedData={(e) => {
                        const v = e.currentTarget
                        if (index !== safeIndex && v.currentTime < 0.1) {
                          try {
                            v.currentTime = 0.25
                          } catch {
                            // Ignore seek restriction
                          }
                        }
                      }}
                    />
                  ) : item.image ? (
                    <img
                      className="rb-carousel-img"
                      src={item.image}
                      alt={item.title || ''}
                      draggable="false"
                      decoding="async"
                    />
                  ) : null}
                  <div className="rb-carousel-scrim" aria-hidden="true" />
                  {item.video && isActive && (
                    <button
                      type="button"
                      className={`rb-carousel-sound-btn${soundOn ? ' is-on' : ''}`}
                      aria-pressed={soundOn}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSoundOn((v) => !v)
                      }}
                    >
                      {soundOn ? '🔊 原声' : '🔇 静音'}
                    </button>
                  )}
                  {(item.title || item.description) && (
                    <div className="rb-carousel-caption">
                      {item.title && <h3 className="rb-carousel-title">{item.title}</h3>}
                      {item.description && <p className="rb-carousel-desc">{item.description}</p>}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {arrows && total > 1 && (
          <>
            <button
              type="button"
              className="rb-carousel-arrow is-prev"
              aria-label="上一张"
              disabled={!loop && safeIndex === 0}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
            >
              ‹
            </button>
            <button
              type="button"
              className="rb-carousel-arrow is-next"
              aria-label="下一张"
              disabled={!loop && safeIndex === total - 1}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
            >
              ›
            </button>
          </>
        )}
      </div>

      {indicator !== 'none' && total > 1 && (
        <div className="rb-carousel-indicators" role="tablist" aria-label="轮播指示器">
          {indicator === 'counter' ? (
            <span className="rb-carousel-counter">
              {safeIndex + 1} / {total}
            </span>
          ) : (
            items.map((item, index) => {
              const isActive = index === safeIndex
              return (
                <button
                  key={item.id ?? index}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`切换到第 ${index + 1} 张`}
                  className={
                    indicator === 'bars'
                      ? `rb-carousel-bar${isActive ? ' is-active' : ''}`
                      : `rb-carousel-dot${isActive ? ' is-active' : ''}`
                  }
                  onClick={() => goTo(index)}
                />
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
