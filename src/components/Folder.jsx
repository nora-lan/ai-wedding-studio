import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  galleryCategoryLabel,
  galleryImage,
  gallerySets,
  packageInfo,
} from '../data/gallery.js'

const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ']

const FILM_CURATION_NOTES = {
  teaser: '“一束微光掠过请柬边缘，十余秒的呼吸，足以让所有宾客记住你们眼里的星辰。”',
  overture: '“花影在慢门里层层舒展，把迎宾时刻谱写成一首温柔的胶片序曲。”',
  signature: '“多幕场景如记忆叠印，在誓言落下的那一瞬，成就全场静默凝望的主礼高光。”',
  odyssey: '“跨越现实疆界的光粒与星海，让你们的爱情像一部奇幻银幕史诗。”',
  couture: '“导演级分镜与私人叙事旁白交织，镌刻一部可传阅一生的爱情微电影。”',
}

const CURATED_PHOTO_IDS = [
  'tulip-vows',
  'confetti-champagne',
  'cathedral-window',
  'seoul-love-note',
  'blush-rose',
  'crimson-courtyard',
]

function circularOffset(index, activeIndex, total) {
  if (total <= 0) return 0
  let diff = index - activeIndex
  const half = Math.floor(total / 2)
  while (diff > half) diff -= total
  while (diff < -half) diff += total
  return diff
}

export default function Folder({
  label = 'AI 婚礼电影',
  items = [],
  size = 1.04,
  onItemClick,
  onOpenGallery,
  onOpenSet,
  onOpenAllFilms,
}) {
  const defaultFilmIndex = useMemo(() => {
    const idx = items.findIndex((it) => it.featured || it.id === 'signature')
    return idx >= 0 ? idx : Math.min(2, Math.max(0, items.length - 1))
  }, [items])

  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [medium, setMedium] = useState('films') // 'films' | 'stills'
  // 同时记录 current 与 prev 索引，默认聚焦主推款 C2 定制故事片（¥2,999）
  const [filmNav, setFilmNav] = useState(() => ({
    current: defaultFilmIndex,
    prev: defaultFilmIndex,
  }))
  const [photoNav, setPhotoNav] = useState({ current: 0, prev: 0 })
  const [soundOn, setSoundOn] = useState(false)

  const stageRef = useRef(null)
  const dialRef = useRef(null)
  const dragTrackRef = useRef(null)
  const videoRefs = useRef({})
  const wheelLockRef = useRef(0)
  const gestureRef = useRef({
    active: false,
    axis: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    swipedAt: 0,
  })

  const curatedStills = useMemo(
    () =>
      CURATED_PHOTO_IDS.map((id) => gallerySets.find((s) => s.id === id)).filter(Boolean),
    [],
  )

  const activeList = medium === 'films' ? items : curatedStills
  const maxFilmIdx = Math.max(0, items.length - 1)
  const maxPhotoIdx = Math.max(0, curatedStills.length - 1)
  const activeIdx =
    medium === 'films'
      ? Math.min(filmNav.current, maxFilmIdx)
      : Math.min(photoNav.current, maxPhotoIdx)
  const prevActiveIdx =
    medium === 'films'
      ? Math.min(filmNav.prev, maxFilmIdx)
      : Math.min(photoNav.prev, maxPhotoIdx)

  const stepActive = useCallback(
    (delta) => {
      if (medium === 'films') {
        if (!items.length) return
        setFilmNav((s) => {
          const cur = Math.min(s.current, items.length - 1)
          return {
            prev: cur,
            current: (cur + delta + items.length) % items.length,
          }
        })
      } else {
        if (!curatedStills.length) return
        setPhotoNav((s) => {
          const cur = Math.min(s.current, curatedStills.length - 1)
          return {
            prev: cur,
            current: (cur + delta + curatedStills.length) % curatedStills.length,
          }
        })
      }
    },
    [curatedStills.length, items.length, medium],
  )

  const setIndexDirect = useCallback(
    (idx) => {
      if (medium === 'films') {
        setFilmNav((s) => ({ prev: s.current, current: idx }))
      } else {
        setPhotoNav((s) => ({ prev: s.current, current: idx }))
      }
    },
    [medium],
  )

  const closeSalon = useCallback(() => {
    setClosing(true)
    setSoundOn(false)
    window.setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 340)
  }, [])

  const openSalon = () => {
    resetStageTilt()
    setClosing(false)
    setOpen(true)
  }

  // 展厅开启时预热画册图片缓存，彻底消除切换白闪
  useEffect(() => {
    if (!open) return
    curatedStills.forEach((set) => {
      if (set?.images?.[0]) {
        const img = new window.Image()
        img.src = galleryImage(set.images[0])
      }
    })
  }, [curatedStills, open])

  // 控制展厅内 C 位视频自动播放：错峰 150ms 启动硬件解码器，避免与滑动过渡首帧抢占手机 GPU 导致黑屏闪烁
  useEffect(() => {
    if (!open || medium !== 'films') {
      Object.values(videoRefs.current).forEach((v) => {
        if (v && !v.paused) v.pause()
      })
      return undefined
    }

    Object.entries(videoRefs.current).forEach(([idx, video]) => {
      if (!video) return
      const isCenter = Number(idx) === activeIdx
      video.muted = !soundOn || !isCenter
      if (!isCenter && !video.paused) {
        video.pause()
      }
    })

    const playTimer = window.setTimeout(() => {
      const centerVideo = videoRefs.current[activeIdx]
      if (centerVideo) {
        centerVideo.muted = !soundOn
        centerVideo.play().catch(() => {})
      }
    }, 150)

    return () => window.clearTimeout(playTimer)
  }, [activeIdx, medium, open, soundOn])

  // 键盘导航 & 锁定背景滚动
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeSalon()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepActive(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepActive(-1)
      }
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [closeSalon, open, stepActive])

  // 底部罗马数字拨盘自动居中当前激活项
  useEffect(() => {
    if (!open || !dialRef.current) return
    const activeBtn = dialRef.current.querySelector('.salon-dial-dot.is-active')
    if (!activeBtn) return
    const bar = dialRef.current
    const br = bar.getBoundingClientRect()
    const er = activeBtn.getBoundingClientRect()
    const offset = er.left - br.left - (br.width - er.width) / 2
    if (Math.abs(offset) > 6) bar.scrollBy({ left: offset, behavior: 'smooth' })
  }, [activeIdx, medium, open])

  // 合拢态画匣 3D 视差倾转
  const handleStagePointerMove = (event) => {
    const el = stageRef.current
    if (!el || open) return
    const rect = el.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--rx', `${(-ny * 10).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(nx * 12).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`)
  }

  function resetStageTilt() {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--gx', '50%')
    el.style.setProperty('--gy', '25%')
  }

  // 展厅滚轮切换
  const handleSalonWheel = (event) => {
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    if (Math.abs(delta) < 18) return
    const now = performance.now()
    if (now - wheelLockRef.current < 340) return
    wheelLockRef.current = now
    stepActive(delta > 0 ? 1 : -1)
  }

  // 零 React 重绘原生 GPU 跟手滑动：直接驱动外层 dragTrackRef，手指松开时与子卡片同曲线收敛归零，实现 0px 跳变与 0 闪屏
  const beginGesture = (x, y) => {
    if (!open) return
    const track = dragTrackRef.current
    if (track) {
      track.style.transition = 'none'
    }
    gestureRef.current = {
      ...gestureRef.current,
      active: true,
      axis: null,
      startX: x,
      startY: y,
      lastX: x,
      startTime: performance.now(),
    }
  }

  const moveGesture = (x, y) => {
    const g = gestureRef.current
    if (!g.active || !open) return
    const dx = x - g.startX
    const dy = y - g.startY
    g.lastX = x

    if (!g.axis) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return
      g.axis = Math.abs(dx) > Math.abs(dy) * 1.08 ? 'x' : 'y'
    }

    if (g.axis !== 'x') return
    const track = dragTrackRef.current
    if (!track) return
    const damped = Math.max(-112, Math.min(112, dx * 0.46))
    track.style.transform = `translate3d(${damped.toFixed(1)}px, 0, 0)`
  }

  const endGesture = () => {
    const g = gestureRef.current
    if (!g.active) return
    const dx = g.lastX - g.startX
    const dt = Math.max(16, performance.now() - g.startTime)
    const velocity = dx / dt
    const wasHorizontal = g.axis === 'x'

    g.active = false
    g.axis = null

    const track = dragTrackRef.current
    if (track) {
      track.style.transition = 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)'
      track.style.transform = 'translate3d(0px, 0, 0)'
    }

    if (!open || !wasHorizontal) return
    if (Math.abs(dx) >= 34 || (Math.abs(dx) >= 18 && Math.abs(velocity) >= 0.32)) {
      g.swipedAt = performance.now()
      stepActive(dx < 0 ? 1 : -1)
    }
  }

  const handleStageClickCapture = (event) => {
    if (performance.now() - gestureRef.current.swipedAt < 280) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  const currentItem = activeList[activeIdx] || null
  const closedPreviewItems = items.slice(0, 5)
  const totalClosedCards = closedPreviewItems.length
  const closedMid = (totalClosedCards - 1) / 2

  return (
    <>
      {/* 首屏右侧合拢态高定光影画匣 */}
      <div
        className={`folder-widget${open ? ' is-portal-open' : ''}`}
        style={{ '--folder-size': size }}
      >
        <div
          ref={stageRef}
          className="folder-stage"
          role="button"
          tabIndex={0}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`开启作品集沉浸式光影艺术展厅（${label}）`}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={resetStageTilt}
          onClick={openSalon}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openSalon()
            }
          }}
        >
          <svg className="folder-astrolabe" viewBox="0 0 360 360" fill="none" aria-hidden="true">
            <circle cx="180" cy="180" r="168" stroke="rgba(230,195,157,0.16)" strokeWidth="0.8" strokeDasharray="3 7" />
            <circle cx="180" cy="180" r="144" stroke="rgba(230,195,157,0.11)" strokeWidth="0.8" />
            <path d="M180 4v14M180 342v14M4 180h14M342 180h14" stroke="rgba(230,195,157,0.32)" strokeWidth="1" />
          </svg>

          <div className="folder-glow" aria-hidden="true" />

          <div className="folder-back" aria-hidden="true">
            <span className="folder-tab">
              <span className="folder-tab-dot" />
              <span className="folder-tab-label">{label}</span>
            </span>
          </div>

          <div className="folder-papers" aria-hidden="true">
            {closedPreviewItems.map((item, index) => {
              const offset = index - closedMid
              const x = offset * 18
              const y = -12 + Math.abs(offset) * 5
              const rotate = offset * 3.2
              const hoverX = offset * 27
              const hoverY = -26 + Math.abs(offset) * 4.5
              const hoverRot = offset * 5.2

              return (
                <div
                  key={item.id || index}
                  className="folder-paper"
                  style={{
                    '--paper-rest': `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(0.88)`,
                    '--paper-bloom': `translate3d(${hoverX}px, ${hoverY}px, 0) rotate(${hoverRot}deg) scale(0.91)`,
                    zIndex: index + 2,
                  }}
                >
                  <div className="folder-paper-spine">
                    <span className="folder-paper-bar" />
                  </div>
                  <div className="folder-paper-media" />
                </div>
              )
            })}
          </div>

          <div className="folder-front" aria-hidden="true">
            <span className="folder-corner is-tl" />
            <span className="folder-corner is-br" />
            <div className="folder-front-text">
              <span className="folder-front-kicker">✦ 曜境光影 · SIGNATURE ARCHIVE</span>
              <h3>作品集</h3>
              <span className="folder-front-sub">
                {items.length} 支院线级婚礼电影 · {gallerySets.length} 组高定样片
              </span>
              <span className="folder-front-pill">开启 3D 弧幕艺术展厅 ↗</span>
            </div>
          </div>
        </div>
      </div>

      {/* 展开态：Portal 破界全屏 3D 弧幕光影艺术沙龙 */}
      {open &&
        createPortal(
          <div
            className={`archive-salon${closing ? ' is-closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label="曜境光影 3D 弧幕作品集艺术展厅"
            onWheel={handleSalonWheel}
            onClick={closeSalon}
          >
            <div className="salon-ambient" aria-hidden="true">
              <div className="salon-halo" />
              <svg className="salon-orbit-svg" viewBox="0 0 1200 720" fill="none">
                <ellipse cx="600" cy="390" rx="540" ry="220" stroke="rgba(230,195,157,0.11)" strokeWidth="1" strokeDasharray="4 9" />
                <ellipse cx="600" cy="390" rx="410" ry="156" stroke="rgba(230,195,157,0.08)" strokeWidth="1" />
                <line x1="600" y1="40" x2="600" y2="680" stroke="rgba(230,195,157,0.05)" strokeWidth="1" />
              </svg>
            </div>

            <header className="salon-topbar" onClick={(e) => e.stopPropagation()}>
              <div className="salon-brand-mark">
                <span className="salon-kicker">✦ ORILUX PRIVATE SALON · 光影私享展</span>
                <strong>
                  {medium === 'films' ? '院线级 AI 婚礼电影展映' : '高定婚纱摄影臻选画廊'}
                </strong>
              </div>

              <div className="salon-medium-switch" role="tablist" aria-label="切换作品集艺术媒介">
                <button
                  type="button"
                  role="tab"
                  aria-selected={medium === 'films'}
                  className={`salon-medium-tab${medium === 'films' ? ' is-active' : ''}`}
                  onClick={() => setMedium('films')}
                >
                  <span>Ⅰ · 婚礼电影</span>
                  <small>CINEMA · 0{items.length}</small>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={medium === 'stills'}
                  className={`salon-medium-tab${medium === 'stills' ? ' is-active' : ''}`}
                  onClick={() => {
                    setSoundOn(false)
                    setMedium('stills')
                  }}
                >
                  <span>Ⅱ · 婚纱画册</span>
                  <small>STILLS · 精选</small>
                </button>
              </div>

              <button
                type="button"
                className="salon-close-btn"
                aria-label="收起作品集展厅"
                onClick={closeSalon}
              >
                <span>收起画匣</span>
                <i aria-hidden="true">✕</i>
              </button>
            </header>

            {/* 核心弧形剧场舞台：零重绘 GPU 跟手层 + 无滤镜遮罩防闪架构 */}
            <div
              className={`salon-arc-stage is-${medium}`}
              onClick={(e) => e.stopPropagation()}
              onClickCapture={handleStageClickCapture}
              onTouchStart={(e) => {
                if (e.touches.length === 1) {
                  beginGesture(e.touches[0].clientX, e.touches[0].clientY)
                }
              }}
              onTouchMove={(e) => {
                if (e.touches.length === 1) {
                  moveGesture(e.touches[0].clientX, e.touches[0].clientY)
                }
              }}
              onTouchEnd={endGesture}
              onTouchCancel={endGesture}
              onPointerDown={(e) => {
                if (e.pointerType === 'mouse' && e.button === 0) {
                  beginGesture(e.clientX, e.clientY)
                }
              }}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse') {
                  moveGesture(e.clientX, e.clientY)
                }
              }}
              onPointerUp={(e) => {
                if (e.pointerType === 'mouse') endGesture()
              }}
              onPointerCancel={(e) => {
                if (e.pointerType === 'mouse') endGesture()
              }}
            >
              <button
                type="button"
                className="salon-arrow is-prev"
                aria-label="上一部作品"
                onClick={() => stepActive(-1)}
              >
                ←
              </button>

              <div className="salon-monoliths">
                <div ref={dragTrackRef} className="salon-drag-track">
                  {medium === 'films'
                    ? items.map((film, idx) => {
                        const step = circularOffset(idx, activeIdx, items.length)
                        const prevStep = circularOffset(idx, prevActiveIdx, items.length)
                        const isWrapping =
                          activeIdx !== prevActiveIdx && Math.abs(step - prevStep) > 2
                        const abs = Math.abs(step)
                        const isCenter = step === 0
                        const outerPull = Math.sign(step) * Math.max(0, abs - 1) * 0.19
                        const stepFactor = Number((step - outerPull).toFixed(3))
                        const tz = -abs * 185
                        const ry = -step * 25
                        const ty = abs * 14
                        const scale = isCenter ? 1 : Math.max(0.7, 0.87 - (abs - 1) * 0.13)
                        const opacity = abs > 2 ? 0 : abs === 2 ? 0.82 : 1

                        return (
                          <article
                            key={film.id || idx}
                            className={`salon-monolith is-film${isCenter ? ' is-center' : ''}${abs >= 2 ? ' is-outer' : ''}${isWrapping ? ' is-wrapping' : ''}`}
                            style={{
                              '--m-transform': `translate3d(calc(-50% + var(--arc-film-x, 330px) * ${stepFactor}), calc(-50% + ${ty}px), calc(${tz}px * var(--arc-depth, 1))) rotateY(calc(${ry}deg * var(--arc-depth, 1))) scale(${scale})`,
                              opacity,
                              zIndex: 20 - abs * 3,
                              pointerEvents: abs > 2 ? 'none' : 'auto',
                            }}
                            onClick={() => {
                              if (!isCenter) {
                                setIndexDirect(idx)
                                return
                              }
                              const targetId = film.id
                              setOpen(false)
                              onItemClick?.(film, idx)
                              if (!onItemClick && targetId) onOpenAllFilms?.()
                            }}
                          >
                            <div className="monolith-frame">
                              <span className="monolith-reg is-tl" aria-hidden="true" />
                              <span className="monolith-reg is-tr" aria-hidden="true" />
                              <span className="monolith-reg is-bl" aria-hidden="true" />
                              <span className="monolith-reg is-br" aria-hidden="true" />

                              <div className="monolith-topline">
                                <span className="monolith-roman">
                                  REEL {ROMAN[idx] || idx + 1} · {film.tag || 'CINEMA'}
                                </span>
                                <span className="monolith-timecode">
                                  35MM ANAMORPHIC · {film.duration}
                                </span>
                              </div>

                              <div className="monolith-screen">
                                <video
                                  ref={(node) => {
                                    videoRefs.current[idx] = node
                                  }}
                                  src={film.video}
                                  muted={!soundOn || !isCenter}
                                  loop
                                  playsInline
                                  preload="auto"
                                  onLoadedData={(e) => {
                                    const v = e.currentTarget
                                    if (v.currentTime < 0.12) {
                                      try {
                                        v.currentTime = 0.25
                                      } catch {
                                        // 忽略首帧定位限制
                                      }
                                    }
                                  }}
                                />
                                <div className="monolith-vignette" />
                                <button
                                  type="button"
                                  className={`monolith-sound-btn${soundOn ? ' is-on' : ''}`}
                                  aria-pressed={soundOn}
                                  tabIndex={isCenter ? 0 : -1}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSoundOn((v) => !v)
                                  }}
                                >
                                  {soundOn ? '🔊 原声放映中' : '🔇 开启配乐原声'}
                                </button>
                                <span className="monolith-wing-hint" aria-hidden="true">
                                  点击移至主幕 ✦
                                </span>
                              </div>

                              <div className="monolith-caption-bar">
                                <div>
                                  <h4>{film.title}</h4>
                                  <small>{film.subtitle || '支持套模板出片或按分钟定制'}</small>
                                </div>
                                <div className="monolith-price-crest">
                                  <span>模板 / 定制可选</span>
                                  <strong>{film.priceLabel}</strong>
                                </div>
                              </div>

                              <div className="monolith-dimmer" aria-hidden="true" />
                            </div>
                          </article>
                        )
                      })
                    : curatedStills.map((set, idx) => {
                        const step = circularOffset(idx, activeIdx, curatedStills.length)
                        const prevStep = circularOffset(idx, prevActiveIdx, curatedStills.length)
                        const isWrapping =
                          activeIdx !== prevActiveIdx && Math.abs(step - prevStep) > 2
                        const abs = Math.abs(step)
                        const isCenter = step === 0
                        const outerPull = Math.sign(step) * Math.max(0, abs - 1) * 0.16
                        const stepFactor = Number((step - outerPull).toFixed(3))
                        const tz = -abs * 170
                        const ry = -step * 24
                        const ty = abs * 12
                        const scale = isCenter ? 1 : Math.max(0.7, 0.87 - (abs - 1) * 0.13)
                        const opacity = abs > 2 ? 0 : abs === 2 ? 0.82 : 1

                        return (
                          <article
                            key={set.id}
                            className={`salon-monolith is-still${isCenter ? ' is-center' : ''}${abs >= 2 ? ' is-outer' : ''}${isWrapping ? ' is-wrapping' : ''}`}
                            style={{
                              '--m-transform': `translate3d(calc(-50% + var(--arc-still-x, 270px) * ${stepFactor}), calc(-50% + ${ty}px), calc(${tz}px * var(--arc-depth, 1))) rotateY(calc(${ry}deg * var(--arc-depth, 1))) scale(${scale})`,
                              opacity,
                              zIndex: 20 - abs * 3,
                              pointerEvents: abs > 2 ? 'none' : 'auto',
                            }}
                            onClick={() => {
                              if (!isCenter) {
                                setIndexDirect(idx)
                                return
                              }
                              setOpen(false)
                              if (onOpenSet) onOpenSet(set.id)
                              else onOpenGallery?.()
                            }}
                          >
                            <div className="still-passepartout">
                              <div className="still-mat-head">
                                <span>ARCHIVE {ROMAN[idx] || idx + 1}</span>
                                <span>{galleryCategoryLabel(set.category)}</span>
                              </div>
                              <div className="still-art-window">
                                <img
                                  src={galleryImage(set.images[0])}
                                  alt={set.title}
                                  decoding="async"
                                  draggable="false"
                                />
                                <span className="still-frame-count">
                                  {set.images.length > 1
                                    ? `合集 · ${String(set.images.length).padStart(2, '0')} 帧`
                                    : '单幅 · 01 帧'}
                                </span>
                              </div>
                              <div className="still-mat-foot">
                                <div>
                                  <h4>{set.title}</h4>
                                  <small>{set.en}</small>
                                </div>
                                <strong>¥{packageInfo.price}</strong>
                              </div>
                              <div className="monolith-dimmer" aria-hidden="true" />
                            </div>
                          </article>
                        )
                      })}
                </div>
              </div>

              <button
                type="button"
                className="salon-arrow is-next"
                aria-label="下一部作品"
                onClick={() => stepActive(1)}
              >
                →
              </button>
            </div>

            <footer className="salon-footer" onClick={(e) => e.stopPropagation()}>
              <span className="salon-swipe-cue" aria-hidden="true">
                ⇄ 左右滑动切换展映 ({activeIdx + 1}/{activeList.length})
              </span>
              {currentItem && (
                <p className="salon-poetic-note">
                  {medium === 'films'
                    ? currentItem.curationQuote ||
                      FILM_CURATION_NOTES[currentItem.id] ||
                      '“套餐内含赠送精修 AI 婚礼写真，一价全包无二次消费。”'
                    : `“「${currentItem.title} · ${currentItem.en}」—— ${galleryCategoryLabel(
                        currentItem.category,
                      )}美学典藏，含 ${packageInfo.poses} 个高定动作与全底片精修交付。”`}
                </p>
              )}

              <div className="salon-controls-row">
                <div ref={dialRef} className="salon-dial" role="tablist" aria-label="选择展映章节">
                  {activeList.map((entry, idx) => (
                    <button
                      key={entry.id || entry.title || idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIdx}
                      className={`salon-dial-dot${idx === activeIdx ? ' is-active' : ''}`}
                      onClick={() => setIndexDirect(idx)}
                    >
                      <span className="dial-roman">{ROMAN[idx] || idx + 1}</span>
                      <span className="dial-title">{entry.title}</span>
                    </button>
                  ))}
                </div>

                <div className="salon-cta-group">
                  {medium === 'films' && currentItem ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary salon-primary-cta"
                        onClick={() => {
                          setOpen(false)
                          onItemClick?.(currentItem, activeIdx)
                        }}
                      >
                        选配「{currentItem.title}」方案 ↗
                      </button>
                      {onOpenAllFilms && (
                        <button
                          type="button"
                          className="btn btn-ghost salon-secondary-cta"
                          onClick={() => {
                            setOpen(false)
                            onOpenAllFilms()
                          }}
                        >
                          浏览全部婚礼电影 →
                        </button>
                      )}
                    </>
                  ) : currentItem ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary salon-primary-cta"
                        onClick={() => {
                          setOpen(false)
                          if (onOpenSet) onOpenSet(currentItem.id)
                          else onOpenGallery?.()
                        }}
                      >
                        展开「{currentItem.title}」档案 ↗
                      </button>
                      {onOpenGallery && (
                        <button
                          type="button"
                          className="btn btn-ghost salon-secondary-cta"
                          onClick={() => {
                            setOpen(false)
                            onOpenGallery()
                          }}
                        >
                          全部 {gallerySets.length} 组作品 →
                        </button>
                      )}
                    </>
                  ) : null}
                </div>
              </div>
            </footer>
          </div>,
          document.body,
        )}
    </>
  )
}
