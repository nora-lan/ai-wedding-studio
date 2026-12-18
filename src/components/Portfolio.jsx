import { useEffect, useMemo, useState } from 'react'
import {
  galleryCategoryLabel,
  galleryImage,
  gallerySets,
  galleryWorks,
  packageInfo,
} from '../data/gallery.js'
import { useDragScroll } from '../hooks/useDragScroll.js'

const pad = (n) => String(n).padStart(2, '0')

const allFeaturedWorks = gallerySets

const HOME_TABS = [
  { id: 'all', label: '精选全览', cats: null },
  { id: 'couture', label: '高定主纱', cats: ['couture'] },
  { id: 'oil', label: '古典油画', cats: ['oil'] },
  { id: 'arch', label: '建筑光影', cats: ['arch'] },
  { id: 'korean', label: '韩式情绪', cats: ['korean'] },
  { id: 'garden', label: '森野花漾', cats: ['garden'] },
  { id: 'oriental', label: '新中式喜嫁', cats: ['oriental'] },
]

function StarMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5c.55 5.6 2.9 7.95 9.5 9.5-6.6 1.55-8.95 3.9-9.5 9.5-.55-5.6-2.9-7.95-9.5-9.5 6.6-1.55 8.95-3.9 9.5-9.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function Arrow({ direction = 'left' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={direction}>
      <path d="M19 12H5m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export default function Portfolio({
  onOpenGallery,
  onOpenSet,
  onToggleCart,
  cart = [],
}) {
  const { ref: trackRef, dragHandlers } = useDragScroll()
  const { ref: tabsRef, dragHandlers: tabsDragHandlers } = useDragScroll()
  const [activeTab, setActiveTab] = useState('all')
  const [scrollRatio, setScrollRatio] = useState(0)

  const works = useMemo(() => {
    const tab = HOME_TABS.find((t) => t.id === activeTab)
    if (!tab || !tab.cats) return allFeaturedWorks
    return allFeaturedWorks.filter((set) => tab.cats.includes(set.category))
  }, [activeTab])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const update = () => {
      const max = track.scrollWidth - track.clientWidth
      setScrollRatio(max > 10 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0)
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [trackRef, works])

  const scrollBy = (direction) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({
      left: direction * Math.min(680, track.clientWidth * 0.78),
      behavior: 'smooth',
    })
  }

  const handleCardPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    event.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`)
    event.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  const isInCart = (set) =>
    cart.some((entry) => entry.key === `set:${set.id}` || entry.key === `set:${set.id}:duo`)

  const handleToggleSet = (event, set) => {
    event.preventDefault()
    event.stopPropagation()
    onToggleCart?.(
      {
        key: `set:${set.id}`,
        kind: 'set',
        name: set.title,
        subtitle: `作品集 · ${galleryCategoryLabel(set.category)} · ¥${packageInfo.price}/${packageInfo.unit} · ${packageInfo.sets} 套 / ${packageInfo.photos} 张照片 / ${packageInfo.retouch} 张精修`,
        image: galleryImage(set.images[0]),
        price: packageInfo.price,
      },
      [`set:${set.id}`, `set:${set.id}:duo`],
    )
  }

  return (
    <section id="portfolio" className="portfolio">
      <div className="portfolio-head">
        <div className="portfolio-intro">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            AI 高定婚纱照 · PORTRAITS
            <span className="eyebrow-line" />
            {pad(allFeaturedWorks.length)} SETS
          </div>
          <h2>
            <span className="title-desktop-only">
              定格高定婚纱，<em>重塑浪漫瞬间。</em>
            </span>
            <span className="title-mobile-only">
              高定婚纱，<em>定格永恒。</em>
            </span>
          </h2>
          <div
            className="portfolio-tabs"
            role="tablist"
            aria-label="首页精选作品风格筛选"
            ref={tabsRef}
            {...tabsDragHandlers}
          >
            {HOME_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`portfolio-tab${activeTab === tab.id ? ' is-active' : ''}`}
                onClick={(event) => {
                  setActiveTab(tab.id)
                  const bar = tabsRef.current
                  const el = event.currentTarget
                  if (bar && el) {
                    const br = bar.getBoundingClientRect()
                    const er = el.getBoundingClientRect()
                    const offset = er.left - br.left - (br.width - er.width) / 2
                    if (Math.abs(offset) > 8) bar.scrollBy({ left: offset, behavior: 'smooth' })
                  }
                  if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="portfolio-side">
          <div className="carousel-controls">
            <button type="button" aria-label="向左浏览" onClick={() => scrollBy(-1)}>
              <Arrow direction="left" />
            </button>
            <button type="button" aria-label="向右浏览" onClick={() => scrollBy(1)}>
              <Arrow direction="right" />
            </button>
          </div>
        </div>
      </div>

      <div className="carousel" ref={trackRef} {...dragHandlers}>
        {works.map((set, index) => {
          const added = isInCart(set)
          return (
            <div
              className="work-card-wrap"
              key={set.id}
              style={{ '--stagger': index }}
              onPointerMove={handleCardPointerMove}
            >
              <a
                className="work-card is-gallery-link"
                href={`#/gallery/${set.id}`}
                aria-label={`查看作品 ${set.title}（${set.images.length} 张样片）`}
                onClick={(event) => {
                  if (!onOpenSet) return
                  event.preventDefault()
                  onOpenSet(set.id)
                }}
              >
                <img
                  src={galleryImage(set.images[0])}
                  alt={set.title}
                  draggable="false"
                  loading="lazy"
                />
                <div className="work-shade" />
                <div className="work-sheen" aria-hidden="true" />
                <span className="work-tag">
                  {galleryCategoryLabel(set.category)} ·{' '}
                  {set.images.length > 1 ? `合集 ${pad(set.images.length)} 帧` : '01 帧'}
                </span>
                <span className="work-view" aria-hidden="true">
                  展开档案 ↗
                </span>
                <div className="work-info">
                  <p>
                    NO.{pad(index + 1)} · ¥{packageInfo.price} / 件（{packageInfo.sets} 套 · {packageInfo.photos} 张照片 · {packageInfo.retouch} 张精修）
                  </p>
                  <h3>{set.title}</h3>
                  <span className="work-en-sub">{set.en}</span>
                </div>
              </a>

              {onToggleCart && (
                <button
                  type="button"
                  className={`work-card-add${added ? ' is-added' : ''}`}
                  aria-pressed={added}
                  aria-label={`${added ? '取消甄选：' : '将 '}${set.title}${added ? '' : ' 加入甄选车'}`}
                  onClick={(event) => handleToggleSet(event, set)}
                >
                  <span className="sel-default">{added ? '✓ 已甄选' : '+ 甄选'}</span>
                  {added && <span className="sel-cancel">✕ 取消</span>}
                </button>
              )}
            </div>
          )
        })}

        <article className="work-card work-cta">
          <div className="cta-star">
            <StarMark />
          </div>
          <p className="cta-kicker">EXPLORE FULL ARCHIVE</p>
          <h3>
            探索全部 {gallerySets.length} 组
            <br />
            高定光影作品集
          </h3>
          <p className="work-cta-sub">{galleryWorks.length} 帧实拍级 AI 样片 · 6 大美学风格</p>
          <a
            href="#/gallery"
            className="btn btn-primary work-cta-btn"
            onClick={(event) => {
              if (!onOpenGallery) return
              event.preventDefault()
              onOpenGallery()
            }}
          >
            进入完整作品集 <span aria-hidden="true">↗</span>
          </a>
        </article>
      </div>

      <div className="portfolio-foot">
        <span className="portfolio-foot-label">⇄ 左右滑动长廊浏览 · 点击卡片展开高定档案</span>
        <div className="portfolio-progress" aria-hidden="true">
          <div
            className="portfolio-progress-bar"
            style={{ transform: `scaleX(${Math.max(0.16, scrollRatio).toFixed(3)})` }}
          />
        </div>
      </div>
    </section>
  )
}
