import { useCallback, useEffect, useState } from 'react'
import { ACTION_SHOTS, BACKDROP_SHOTS } from '../data/journalData.js'
import '../journal.css'

const COLLECTIONS = {
  action: ACTION_SHOTS,
  backdrop: BACKDROP_SHOTS,
}

const pad = (n) => String(n).padStart(2, '0')

export default function JournalPage({ onBack, embedded = false }) {
  const [tab, setTab] = useState('action')
  const [preview, setPreview] = useState(null) // { index }

  const list = COLLECTIONS[tab]

  const closePreview = useCallback(() => setPreview(null), [])
  const stepPreview = useCallback(
    (delta) => {
      setPreview((prev) => {
        if (!prev) return prev
        return { index: (prev.index + delta + list.length) % list.length }
      })
    },
    [list.length],
  )

  useEffect(() => {
    if (preview === null) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') closePreview()
      if (event.key === 'ArrowLeft') stepPreview(-1)
      if (event.key === 'ArrowRight') stepPreview(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview, closePreview, stepPreview])

  const switchTab = (next) => {
    setTab(next)
    setPreview(null)
  }

  const current = preview ? list[preview.index] : null

  return (
    <section
      className={`journal-page${embedded ? ' is-embedded' : ''}`}
      aria-label="动作背景 · 姿势与场景素材"
    >
      <div className="journal-shell">
        {!embedded && (
          <>
            <div className="journal-topbar">
              <button type="button" className="films-back" onClick={onBack}>
                <span aria-hidden="true">←</span> 返回首页
              </button>
              <span className="journal-meta">动作背景 · 姿势与场景灵感库</span>
            </div>

            <header className="journal-hero">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                ORILUX JOURNAL · 动作与背景灵感库
                <span className="eyebrow-line" />
                CURATED EDITION
              </div>
              <h1>
                先选心动动作，<em>再定梦中场景。</em>
              </h1>
              <p className="journal-lead">
                收录全部 <strong>{ACTION_SHOTS.length} 款动作</strong>与 <strong>{BACKDROP_SHOTS.length} 款婚礼背景</strong>两类灵感，左右切换查看。
                挑选喜欢的组合发给顾问，即可按你的动作与场景偏好一对一专属定制。
              </p>
            </header>
          </>
        )}

        <div className="journal-tabs" role="tablist" aria-label="素材分类">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'action'}
            className={`journal-tab${tab === 'action' ? ' is-active' : ''}`}
            onClick={() => switchTab('action')}
          >
            <span className="journal-tab-cn">动作</span>
            <small className="journal-tab-en">POSES</small>
            <span className="journal-tab-count">{pad(ACTION_SHOTS.length)}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'backdrop'}
            className={`journal-tab${tab === 'backdrop' ? ' is-active' : ''}`}
            onClick={() => switchTab('backdrop')}
          >
            <span className="journal-tab-cn">背景</span>
            <small className="journal-tab-en">BACKDROPS</small>
            <span className="journal-tab-count">{pad(BACKDROP_SHOTS.length)}</span>
          </button>
        </div>

        <div className="journal-grid" key={tab}>
          {list.map((shot, index) => (
            <button
              type="button"
              className="journal-card"
              key={shot.id || shot.file}
              style={{ '--stagger': index }}
              onClick={() => setPreview({ index })}
              aria-label={`放大查看${shot.label}`}
            >
              <span className="journal-card-media">
                <img src={shot.src} alt={shot.label} loading="lazy" />
                <span className="journal-card-shade" />
                <span className="journal-card-index">{pad(index + 1)}</span>
                <span className="journal-card-zoom">⤢ 点击查看大图</span>
              </span>
              <span className="journal-card-info">
                <span className="journal-card-title">{shot.label}</span>
                <span className="journal-card-sub">{shot.en || shot.set}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="journal-footnote">
          <span>✦ 动作与背景可自由搭配，最终成片以顾问 1 对 1 策划为准</span>
          <button type="button" onClick={onBack}>
            返回首页 →
          </button>
        </div>
      </div>

      {current && (
        <div className="journal-lightbox" role="dialog" aria-modal="true" aria-label={current.label} onClick={closePreview}>
          <button type="button" className="journal-lb-close" aria-label="关闭大图" onClick={closePreview}>
            ×
          </button>
          <button
            type="button"
            className="journal-lb-nav is-prev"
            aria-label="上一张"
            onClick={(event) => {
              event.stopPropagation()
              stepPreview(-1)
            }}
          >
            ←
          </button>
          <figure className="journal-lb-figure" onClick={(event) => event.stopPropagation()}>
            <img src={current.src} alt={current.label} />
            <figcaption>
              <span className="journal-lb-count">
                {pad(preview.index + 1)} / {pad(list.length)}
              </span>
              <b>{current.label}</b>
              <small>{current.en || current.set}</small>
            </figcaption>
          </figure>
          <button
            type="button"
            className="journal-lb-nav is-next"
            aria-label="下一张"
            onClick={(event) => {
              event.stopPropagation()
              stepPreview(1)
            }}
          >
            →
          </button>
        </div>
      )}
    </section>
  )
}
