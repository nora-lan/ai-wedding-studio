import { useEffect, useRef, useState } from 'react'
import { FILM_WORKS } from '../data/filmPricing.js'

const FEATURED_TEASERS = FILM_WORKS.slice(0, 4)

export default function HomeFilmsTeaser({ onOpenFilms, onOpenPricing }) {
  const [activeIndex, setActiveIndex] = useState(2) // 默认聚焦主推款「誓言纪事」
  const [soundOn, setSoundOn] = useState(false)
  const videoRef = useRef(null)

  const current = FEATURED_TEASERS[activeIndex] || FILM_WORKS[0]

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !soundOn
    video.play().catch(() => {})
  }, [activeIndex, soundOn])

  return (
    <section id="films-teaser" className="home-films-teaser" aria-label="AI 婚礼视频引导">
      <div className="home-films-glow" aria-hidden="true" />
      <div className="home-films-inner">
        <div className="home-films-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            院线级婚礼电影 · CINEMA
            <span className="eyebrow-line" />
            0{FILM_WORKS.length} FILMS
          </div>
          <h2>
            让婚纱照会呼吸，
            <br />
            <em>成就不朽电影。</em>
          </h2>
          <p className="home-films-desc">
            6 大院线级主题，按作品固定标价、一价全包，横竖双版交付并赠精修写真。
          </p>

          <div className="home-films-actions">
            <button
              type="button"
              className="home-films-btn is-primary"
              onClick={() => onOpenFilms?.()}
            >
              进入 AI 婚礼视频展厅 <span aria-hidden="true">↗</span>
            </button>
            {onOpenPricing && (
              <button
                type="button"
                className="home-films-btn"
                onClick={onOpenPricing}
              >
                查看透明报价 →
              </button>
            )}
          </div>
        </div>

        <div className="home-films-stage">
          <div
            className="home-films-screen"
            role="button"
            tabIndex={0}
            aria-label={`观看婚礼电影样片：${current.title}`}
            onClick={() => onOpenFilms?.(current.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onOpenFilms?.(current.id)
              }
            }}
          >
            <video
              ref={videoRef}
              key={current.id}
              src={current.video}
              muted={!soundOn}
              loop
              playsInline
              autoPlay
              preload="metadata"
            />
            <div className="home-films-scrim" aria-hidden="true" />
            <div className="home-films-screen-top">
              <span className="home-films-badge">
                {current.badge} · {current.sampleDuration}
              </span>
              <button
                type="button"
                className={`home-films-sound${soundOn ? ' is-on' : ''}`}
                aria-pressed={soundOn}
                onClick={(e) => {
                  e.stopPropagation()
                  setSoundOn((v) => !v)
                }}
              >
                {soundOn ? '🔊 原声' : '🔇 静音'}
              </button>
            </div>
            <div className="home-films-screen-foot">
              <div>
                <small>{current.tier}</small>
                <h3>{current.title}</h3>
              </div>
              <span className="home-films-watch-pill">完整试看 ↗</span>
            </div>
          </div>

          <div className="home-films-switcher" role="tablist" aria-label="切换预览样片">
            {FEATURED_TEASERS.map((work, idx) => (
              <button
                key={work.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`home-films-pill${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <span>0{idx + 1}</span>
                <b>{work.title}</b>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
