import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  galleryCategories,
  galleryCategoryLabel,
  galleryDetailPhotos,
  galleryImage,
  galleryLongshot,
  gallerySetIntro,
  gallerySets,
  galleryWorks,
  packageInfo,
} from '../data/gallery.js'
import { useDragScroll } from '../hooks/useDragScroll.js'
import { useSwipeGesture } from '../hooks/useSwipeGesture.js'
import StylesPage from './StylesPage.jsx'
import JournalPage from './JournalPage.jsx'
import '../gallery-page.css'

const pad = (n) => String(n).padStart(2, '0')

function SpotlightTriptych({ set, onOpen }) {
  const { ref, dragHandlers } = useDragScroll()
  const frameCount = set.images.length
  const mediaColsClass =
    frameCount === 1 ? ' is-single-frame' : frameCount === 2 ? ' is-duo-frame' : ''

  return (
    <div
      ref={ref}
      className={`gp-spotlight-triptych${mediaColsClass}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(set.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(set.id)
        }
      }}
      {...dragHandlers}
    >
      {set.images.map((imgId, i) => (
        <div
          className={`gp-spotlight-frame${i >= 3 ? ' is-mobile-extra' : ''}`}
          key={imgId}
        >
          <img
            src={galleryImage(imgId)}
            alt={`${set.title} 分镜 0${i + 1}`}
            loading="lazy"
            draggable="false"
          />
          <span>
            FRAME 0{i + 1} / 0{frameCount}
          </span>
        </div>
      ))}
    </div>
  )
}

const ASPECT_OPTIONS = [
  { id: '3:4', label: '3:4 杂志画册竖版', note: '适合相册入册与小红书精发' },
  { id: '16:9', label: '16:9 婚宴迎宾大屏', note: '适合酒店主屏横幅与投影' },
  { id: '9:16', label: '9:16 电子请柬全屏', note: '适合手机锁屏与朋友圈海报' },
]

const TIER_OPTIONS = [
  {
    id: 'single',
    name: '单套高定体验',
    price: 299, // 单件价（打包计价按件数，5 件内统一 ¥299）
    qty: 1,
    badge: '入门首选',
    spec: '1 件 · 5 套造型 · 50 张照片 · 15 张精修 · 底片全送',
  },
  {
    id: 'duo-upgrade',
    name: '双套影像联订',
    price: 299,
    qty: 2,
    badge: '热门之选',
    spec: '2 件 · 10 套造型 · 100 张照片 · 30 张精修 · 底片全送',
  },
]

export default function GalleryPage({
  onBack,
  onOpenStyles,
  initialSection = 'sets',
  onSectionChange,
  stylesGender = 'women',
  onStylesGenderChange,
  initialSetId = null,
  onSetChange,
  onToggleCart,
  onAddToCart,
  onQuickCheckout,
  onOpenCart,
  cart = [],
}) {
  const [fallbackSection, setFallbackSection] = useState(initialSection)
  const [fallbackGender, setFallbackGender] = useState(stylesGender)
  const activeSection = onSectionChange ? initialSection : fallbackSection
  const activeGender = onStylesGenderChange ? stylesGender : fallbackGender

  const switchSection = (next) => {
    if (onSectionChange) onSectionChange(next)
    else setFallbackSection(next)
  }

  const switchGender = (next) => {
    if (onStylesGenderChange) onStylesGenderChange(next)
    else setFallbackGender(next)
  }

  const [active, setActive] = useState('all')
  const [layoutMode, setLayoutMode] = useState('portrait') // 'portrait' | 'landscape'
  const [fallbackSetId, setFallbackSetId] = useState(initialSetId)
  const activeSetId = onSetChange ? initialSetId : fallbackSetId

  const changeSet = useCallback(
    (setId) => {
      if (onSetChange) onSetChange(setId)
      else setFallbackSetId(setId)
    },
    [onSetChange],
  )

  const [overflowing, setOverflowing] = useState(false)
  const [frameBySet, setFrameBySet] = useState({})
  const [zoomedSetId, setZoomedSetId] = useState(null)
  const [aspectChoice, setAspectChoice] = useState('3:4')
  const [favorites, setFavorites] = useState({})
  const [hintBySet, setHintBySet] = useState({})
  const { ref: filterRef, dragHandlers } = useDragScroll()
  const readerRef = useRef(null)

  const activeFrameIdx = activeSetId ? frameBySet[activeSetId] || 0 : 0
  const setActiveFrameIdx = (idx) => {
    if (!activeSetId) return
    setFrameBySet((prev) => ({ ...prev, [activeSetId]: idx }))
  }
  const zoomed = Boolean(activeSetId && zoomedSetId === activeSetId)
  const setZoomed = (next) => {
    if (!activeSetId) return
    const val = typeof next === 'function' ? next(zoomed) : next
    setZoomedSetId(val ? activeSetId : null)
  }
  const offerHint = activeSetId ? hintBySet[activeSetId] || '' : ''
  const setOfferHint = (msg) => {
    if (!activeSetId) return
    setHintBySet((prev) => ({ ...prev, [activeSetId]: msg }))
  }

  useEffect(() => {
    const bar = filterRef.current
    if (!bar) return undefined
    const check = () => setOverflowing(bar.scrollWidth > bar.clientWidth + 2)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(bar)
    window.addEventListener('resize', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', check)
    }
  }, [filterRef])

  const visibleSets = useMemo(
    () =>
      active === 'all'
        ? gallerySets
        : gallerySets.filter((set) => set.category === active),
    [active],
  )

  const currentSetIndex = activeSetId
    ? gallerySets.findIndex((set) => set.id === activeSetId)
    : -1
  const currentSet = currentSetIndex >= 0 ? gallerySets[currentSetIndex] : null
  const setNo = currentSetIndex + 1

  useEffect(() => {
    if (readerRef.current) {
      readerRef.current.scrollTop = 0
    }
  }, [activeSetId])

  const stepSet = useCallback(
    (offset) => {
      if (currentSetIndex < 0) return
      const nextIdx = (currentSetIndex + offset + gallerySets.length) % gallerySets.length
      changeSet(gallerySets[nextIdx].id)
    },
    [changeSet, currentSetIndex],
  )

  const selectedTier = TIER_OPTIONS[0]
  const selectedAspect = ASPECT_OPTIONS.find((item) => item.id === aspectChoice) || ASPECT_OPTIONS[0]

  const buildSetCartItem = (set, tier = TIER_OPTIONS[0], aspect = ASPECT_OPTIONS[0]) => {
    const isUpgrade = tier.id === 'duo-upgrade'
    return {
      key: isUpgrade ? `set:${set.id}:duo` : `set:${set.id}`,
      kind: 'set',
      name: isUpgrade ? `${set.title}（双组联订）` : set.title,
      subtitle: `作品集 · ${galleryCategoryLabel(set.category)} · ${aspect.id} 画幅 · ${tier.spec}`,
      image: galleryImage(set.images[0]),
      price: tier.price,
      qty: tier.qty || 1,
    }
  }

  const isInCart = (set) =>
    cart.some((entry) => entry.key === `set:${set.id}` || entry.key === `set:${set.id}:duo`)

  const toggleSetCart = (set, tier = TIER_OPTIONS[0], aspect = ASPECT_OPTIONS[0]) => {
    const item = buildSetCartItem(set, tier, aspect)
    const setKeys = [`set:${set.id}`, `set:${set.id}:duo`]
    if (onToggleCart) {
      return onToggleCart(item, setKeys)
    }
    onAddToCart?.(item)
    return true
  }

  const handleCardPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    event.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`)
    event.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  const chooseCategory = (id, event) => {
    setActive(id)
    changeSet(null)
    const bar = filterRef.current
    const el = event?.currentTarget
    if (bar && el) {
      const br = bar.getBoundingClientRect()
      const er = el.getBoundingClientRect()
      const offset = er.left - br.left - (br.width - er.width) / 2
      if (Math.abs(offset) > 8) bar.scrollBy({ left: offset, behavior: 'smooth' })
    }
  }

  const scrollFilter = (directionValue) => {
    const bar = filterRef.current
    if (!bar) return
    bar.scrollBy({ left: directionValue * Math.min(360, bar.clientWidth * 0.7), behavior: 'smooth' })
  }

  useEffect(() => {
    if (!activeSetId) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (zoomed) setZoomedSetId(null)
        else changeSet(null)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepSet(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepSet(1)
        return
      }
      const reader = readerRef.current
      if (!reader) return
      const amount = Math.max(280, reader.clientHeight * 0.65)
      if (['ArrowDown', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault()
        reader.scrollBy({ top: amount, behavior: 'smooth' })
      } else if (['ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault()
        reader.scrollBy({ top: -amount, behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [activeSetId, changeSet, stepSet, zoomed])

  const activeFrameId = currentSet
    ? currentSet.images[Math.min(activeFrameIdx, currentSet.images.length - 1)]
    : null

  const handleStageSwipe = useCallback(
    (direction) => {
      if (!currentSet) return
      const len = currentSet.images.length
      if (len > 1) {
        const nextIdx = (Math.min(activeFrameIdx, len - 1) + direction + len) % len
        setFrameBySet((prev) => ({ ...prev, [currentSet.id]: nextIdx }))
        setZoomedSetId(null)
      } else {
        stepSet(direction)
      }
    },
    [activeFrameIdx, currentSet, stepSet],
  )

  const { dragRef: stageDragRef, swipeHandlers: stageSwipeHandlers } = useSwipeGesture({
    onSwipeLeft: () => handleStageSwipe(1),
    onSwipeRight: () => handleStageSwipe(-1),
    threshold: 34,
    damping: 0.4,
    minOffset: -92,
    maxOffset: 92,
    disabled: !currentSet || zoomed,
  })

  // 预热本套系全部分镜与相邻套系主图缓存，彻底消除手机端左右滑动切图白闪
  useEffect(() => {
    if (!currentSet) return
    currentSet.images.forEach((id) => {
      const img = new window.Image()
      img.src = galleryImage(id)
    })
    if (currentSetIndex >= 0 && gallerySets.length > 1) {
      const prevSet = gallerySets[(currentSetIndex - 1 + gallerySets.length) % gallerySets.length]
      const nextSet = gallerySets[(currentSetIndex + 1) % gallerySets.length]
      ;[prevSet, nextSet].forEach((s) => {
        if (s?.images?.[0]) {
          const img = new window.Image()
          img.src = galleryImage(s.images[0])
        }
      })
    }
  }, [currentSet, currentSetIndex])

  const relatedSets = useMemo(() => {
    if (!currentSet) return []
    const sameCat = gallerySets.filter(
      (item) => item.category === currentSet.category && item.id !== currentSet.id,
    )
    const others = gallerySets.filter(
      (item) => item.category !== currentSet.category && item.id !== currentSet.id,
    )
    return [...sameCat, ...others].slice(0, 4)
  }, [currentSet])

  return (
    <div className="gp-page">
      <section className="gp-hero">
        <div className="gp-hero-glow" aria-hidden="true" />
        <div className="gp-hero-inner">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            GALLERY ARCHIVE · 高定样片作品集
            <span className="eyebrow-line" />
            ORILUX 2026
          </div>
          <h1>
            Every frame, <em>a forever.</em>
          </h1>
          <p>
            {pad(gallerySets.length)} 组真实光影套系，{pad(galleryWorks.length)} 帧高精样片，横跨六大审美纪元。
            <br className="gp-desktop-br" />
            点击任意作品展开高定档案，自由切换套系分镜、画幅偏好并一键锁档定制。
          </p>
          <div className="gp-stats">
            <div className="gp-stat-card">
              <strong>{pad(gallerySets.length)}</strong>
              <span>组典藏套系</span>
            </div>
            <i className="gp-stats-divider" aria-hidden="true" />
            <div className="gp-stat-card">
              <strong>{pad(galleryCategories.length - 1)}</strong>
              <span>大美学风格</span>
            </div>
            <i className="gp-stats-divider" aria-hidden="true" />
            <div className="gp-stat-card">
              <strong>{pad(galleryWorks.length)}</strong>
              <span>帧精修样片</span>
            </div>
            <i className="gp-stats-divider" aria-hidden="true" />
            <div className="gp-stat-card">
              <strong>¥{packageInfo.price}</strong>
              <span>起一价全包</span>
            </div>
          </div>
        </div>
      </section>

      <section className="gp-body">
        <div className="gp-hub-tabs" role="tablist" aria-label="作品集子版块切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'sets'}
            className={`gp-hub-tab${activeSection === 'sets' ? ' is-active' : ''}`}
            onClick={() => switchSection('sets')}
          >
            <span>典藏样片</span>
            <small>SETS</small>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'styles'}
            className={`gp-hub-tab${activeSection === 'styles' ? ' is-active' : ''}`}
            onClick={() => switchSection('styles')}
          >
            <span>婚纱礼服</span>
            <small>STYLES</small>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'journal'}
            className={`gp-hub-tab${activeSection === 'journal' ? ' is-active' : ''}`}
            onClick={() => switchSection('journal')}
          >
            <span>动作背景</span>
            <small>POSES &amp; SCENES</small>
          </button>
        </div>

        {activeSection === 'styles' ? (
          <StylesPage
            key={activeGender}
            embedded
            gender={activeGender}
            onSwitch={switchGender}
            onBack={onBack}
            onToggleCart={onToggleCart}
            onAddToCart={onAddToCart}
            onOpenCart={onOpenCart}
            cart={cart}
          />
        ) : activeSection === 'journal' ? (
          <JournalPage embedded onBack={onBack} />
        ) : (
          <>
        <div className="gp-filter-wrap">
          <div
            className="gp-filter-bar"
            role="tablist"
            aria-label="作品集风格分类"
            ref={filterRef}
            {...dragHandlers}
          >
            {galleryCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active === category.id}
                className={`gp-filter-tab${active === category.id ? ' is-active' : ''}`}
                onClick={(event) => chooseCategory(category.id, event)}
              >
                <span>{category.label}</span>
                <small>{pad(category.setCount)}</small>
              </button>
            ))}
          </div>
          {overflowing && (
            <div className="gp-filter-arrows">
              <button type="button" aria-label="向左浏览分类" onClick={() => scrollFilter(-1)}>‹</button>
              <button type="button" aria-label="向右浏览分类" onClick={() => scrollFilter(1)}>›</button>
            </div>
          )}
          <div className="gp-layout-switch" role="group" aria-label="切换作品集展示版式">
            <button
              type="button"
              className={`gp-layout-btn${layoutMode === 'portrait' ? ' is-active' : ''}`}
              aria-pressed={layoutMode === 'portrait'}
              onClick={() => setLayoutMode('portrait')}
              title="竖版展示"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="4" y="2" width="8" height="12" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span>竖版</span>
            </button>
            <button
              type="button"
              className={`gp-layout-btn${layoutMode === 'landscape' ? ' is-active' : ''}`}
              aria-pressed={layoutMode === 'landscape'}
              onClick={() => setLayoutMode('landscape')}
              title="横版展示"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="4" width="12" height="8" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span>横版</span>
            </button>
          </div>
        </div>
        {overflowing && <p className="gp-filter-hint">左右拖动或点击箭头浏览全部分类 · DRAG TO EXPLORE</p>}

        {/* 横版模式：全部作品以宽幕横向展台卡片呈现 */}
        {layoutMode === 'landscape' ? (
          <div className="gp-spotlight-list" key={`landscape-${active}`}>
            {visibleSets.map((set, idx) => {
              const added = isInCart(set)
              const frameCount = set.images.length
              return (
                <article
                  key={set.id}
                  className="gp-spotlight"
                  style={{ '--stagger': idx }}
                  onPointerMove={handleCardPointerMove}
                  aria-label={`作品集 ${set.title}`}
                >
                  <div className="gp-spotlight-media-col">
                    <SpotlightTriptych set={set} onOpen={changeSet} />
                    {frameCount > 1 && (
                      <p className="gp-spotlight-swipe-cue" aria-hidden="true">
                        ⇄ 左右滑动浏览 {pad(frameCount)} 帧完整分镜 · 点击图片展开档案
                      </p>
                    )}
                  </div>

                  <div className="gp-spotlight-info">
                    <span className="gp-spotlight-kicker">
                      ✦ SIGNATURE COLLECTION · {galleryCategoryLabel(set.category)} ·{' '}
                      {frameCount > 1 ? `合集 ${pad(frameCount)} 帧` : '单幅 01 帧'}
                    </span>
                    <h2>{set.title}</h2>
                    <span className="gp-spotlight-en">{set.en}</span>
                    <p>{set.desc}</p>
                    <div className="gp-spotlight-meta">
                      <span>¥{packageInfo.price} / 件（1-5 件 ¥{packageInfo.price} · 6-10 件 ¥598）</span>
                      <i aria-hidden="true">·</i>
                      <span>{packageInfo.sets} 套 · {packageInfo.photos} 张照片 · {packageInfo.retouch} 张精修</span>
                      <i aria-hidden="true">·</i>
                      <span>精修底片全送</span>
                    </div>
                    <div className="gp-spotlight-actions">
                      <button
                        type="button"
                        className="gp-sym-open"
                        onClick={() => changeSet(set.id)}
                      >
                        {frameCount > 1
                          ? `展开 ${pad(frameCount)} 帧完整合集 ↗`
                          : '展开高定档案 ↗'}
                      </button>
                      <button
                        type="button"
                        className={`gp-sym-select${added ? ' is-added' : ''}`}
                        aria-pressed={added}
                        onClick={() => toggleSetCart(set)}
                      >
                        <span className="sel-default">
                          {added ? '✓ 已甄选' : '+ 加入甄选'}
                        </span>
                        {added && <span className="sel-cancel">✕ 取消甄选</span>}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          /* 竖版模式：全部作品以竖版卡片矩阵呈现，不含顶部横幅展台 */
          <div
            className={`gp-sym-grid is-count-${visibleSets.length}`}
            key={`portrait-${active}`}
          >
            {visibleSets.map((set, idx) => {
              const added = isInCart(set)
              const isMulti = set.images.length > 1
              return (
                <article
                  className="gp-sym-card"
                  key={set.id}
                  style={{ '--stagger': idx }}
                  onPointerMove={handleCardPointerMove}
                >
                  <button
                    type="button"
                    className="gp-sym-media"
                    onClick={() => changeSet(set.id)}
                    aria-label={`查看作品 ${set.title}（${set.images.length} 张）`}
                  >
                    <img
                      src={galleryImage(set.images[0])}
                      alt={set.title}
                      loading="lazy"
                      draggable="false"
                    />
                    <div className="gp-card-sheen" aria-hidden="true" />
                    <div className="gp-sym-topbadges">
                      <span className="gp-card-no">NO.{pad(idx + 1)}</span>
                      <span className={`gp-card-count ${isMulti ? 'is-collection' : 'is-single'}`}>
                        {isMulti ? `合集 · ${pad(set.images.length)} 帧` : '单幅 · 01 帧'}
                      </span>
                    </div>
                    {isMulti && (
                      <div className="gp-sym-dots" aria-hidden="true">
                        {set.images.map((imgId, dotIdx) => (
                          <i key={imgId} className={dotIdx === 0 ? 'is-active' : undefined} />
                        ))}
                      </div>
                    )}
                  </button>

                  <div className="gp-sym-pedestal">
                    <div className="gp-sym-spec-block">
                      <span className="gp-sym-cat">
                        {galleryCategoryLabel(set.category)} ·{' '}
                        <strong>¥{packageInfo.price} / 件</strong>
                      </span>
                      <span className="gp-sym-specs">
                        <span>{packageInfo.sets} 套造型</span>
                        <i aria-hidden="true">·</i>
                        <span>{packageInfo.photos} 张照片</span>
                        <i aria-hidden="true">·</i>
                        <span>{packageInfo.retouch} 张精修</span>
                      </span>
                    </div>
                    <h3 onClick={() => changeSet(set.id)}>{set.title}</h3>
                    <p className="gp-sym-en">{set.en}</p>

                    <div className="gp-sym-actions">
                      <button
                        type="button"
                        className="gp-sym-open"
                        onClick={() => changeSet(set.id)}
                      >
                        展开档案 ↗
                      </button>
                      <button
                        type="button"
                        className={`gp-sym-select${added ? ' is-added' : ''}`}
                        aria-pressed={added}
                        aria-label={`${added ? '取消甄选：' : '将 '}${set.title}${added ? '' : ' 加入甄选车'}`}
                        onClick={() => toggleSetCart(set)}
                      >
                        <span className="sel-default">{added ? '✓ 已甄选' : '+ 加入甄选'}</span>
                        {added && <span className="sel-cancel">✕ 取消甄选</span>}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="gp-cta">
          <p>找到令你心动的光影叙事了吗？</p>
          <div className="gp-cta-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => (onOpenStyles ? onOpenStyles() : switchSection('styles'))}
            >
              挑选男女礼服款式 <span aria-hidden="true">↗</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              返回首页
            </button>
          </div>
        </div>
          </>
        )}

      </section>

      {currentSet && (
        <div
          className="gp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${currentSet.title} 作品高定详情`}
          onClick={() => changeSet(null)}
        >
          <header className="gp-reader-bar" onClick={(event) => event.stopPropagation()}>
            <div className="gp-reader-meta">
              <span className="gp-reader-no">ARCHIVE {pad(setNo)} / {pad(gallerySets.length)}</span>
              <h3>{currentSet.title}</h3>
              <span className="gp-reader-count">
                {galleryCategoryLabel(currentSet.category)} · 共 {pad(currentSet.images.length)} 帧样片
              </span>
            </div>

            <div className="gp-reader-actions">
              <div className="gp-reader-switch" role="group" aria-label="切换相邻作品套系">
                <button
                  type="button"
                  className="gp-reader-step"
                  onClick={() => stepSet(-1)}
                  aria-label="上一组作品"
                >
                  ← 上一组
                </button>
                <button
                  type="button"
                  className="gp-reader-step"
                  onClick={() => stepSet(1)}
                  aria-label="下一组作品"
                >
                  下一组 →
                </button>
              </div>
              <a
                className="gp-reader-save"
                href={galleryLongshot(currentSet.id)}
                download={`ORILUX-${currentSet.en}.jpg`}
              >
                下载套系长图 ↓
              </a>
              <button
                type="button"
                className="gp-reader-close"
                aria-label="关闭详情"
                onClick={() => changeSet(null)}
              >
                ×
              </button>
            </div>
          </header>

          <div
            className="gp-reader"
            ref={readerRef}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="gp-dossier-shell">
              {/* 核心双栏高定详情：左侧高清主图与分镜切换，右侧黑金定制档案 */}
              <div className="gp-dossier">
                <div className="gp-stage">
                  <div
                    className={`gp-stage-frame${zoomed ? ' is-zoomed' : ''}`}
                    onClick={() => setZoomed((prev) => !prev)}
                    role="button"
                    tabIndex={0}
                    aria-label={zoomed ? '点击还原主图比例' : '左右滑动切换画面，点击放大检视细节'}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setZoomed((prev) => !prev)
                      }
                    }}
                    {...stageSwipeHandlers}
                  >
                    <img
                      ref={stageDragRef}
                      className="gp-detail-hero"
                      src={galleryImage(activeFrameId)}
                      alt={`${currentSet.title} 第 ${activeFrameIdx + 1} 帧`}
                      decoding="async"
                      draggable="false"
                    />
                    <span className="gp-stage-badge">
                      {currentSet.images.length > 1
                        ? `合集分镜 ${pad(activeFrameIdx + 1)} / ${pad(currentSet.images.length)}`
                        : '单幅典藏 01 / 01'}{' '}
                      · NO.{pad(activeFrameId)}
                    </span>
                    {currentSet.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="gp-frame-nav is-prev"
                          aria-label="上一帧样片"
                          onClick={(event) => {
                            event.stopPropagation()
                            const len = currentSet.images.length
                            setActiveFrameIdx((activeFrameIdx - 1 + len) % len)
                            setZoomed(false)
                          }}
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="gp-frame-nav is-next"
                          aria-label="下一帧样片"
                          onClick={(event) => {
                            event.stopPropagation()
                            const len = currentSet.images.length
                            setActiveFrameIdx((activeFrameIdx + 1) % len)
                            setZoomed(false)
                          }}
                        >
                          ›
                        </button>
                      </>
                    )}
                    <span className="gp-stage-zoom-hint">
                      {zoomed ? '点击还原视图 −' : '点击检视画质细节 +'}
                    </span>
                  </div>

                  {currentSet.images.length > 1 && (
                    <div className="gp-thumbs" role="tablist" aria-label="切换本套系样片分镜">
                      {currentSet.images.map((imgId, idx) => (
                        <button
                          key={imgId}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeFrameIdx}
                          className={`gp-thumb${idx === activeFrameIdx ? ' is-active' : ''}`}
                          onClick={() => {
                            setActiveFrameIdx(idx)
                            setZoomed(false)
                          }}
                        >
                          <img src={galleryImage(imgId)} alt={`分镜 ${pad(idx + 1)}`} draggable="false" />
                          <span>{pad(idx + 1)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="gp-mobile-set-nav">
                    <button type="button" onClick={() => stepSet(-1)}>
                      ‹ 上一组套系
                    </button>
                    <span>
                      ⇄ {currentSet.images.length > 1 ? '左右滑主图切分镜' : '左右滑主图切套系'}
                    </span>
                    <button type="button" onClick={() => stepSet(1)}>
                      下一组套系 ›
                    </button>
                  </div>
                </div>

                <aside className="gp-panel">
                  <div className="gp-panel-head">
                    <span className="gp-panel-kicker">
                      ORILUX HAUTE COUTURE · {galleryCategoryLabel(currentSet.category)}
                    </span>
                    <div className="gp-panel-title-row">
                      <div>
                        <h4>{currentSet.title}</h4>
                        <p className="gp-panel-en">{currentSet.en}</p>
                      </div>
                      <button
                        type="button"
                        className={`gp-fav-pill${favorites[currentSet.id] ? ' is-on' : ''}`}
                        aria-label="收藏该套系"
                        onClick={() =>
                          setFavorites((prev) => ({
                            ...prev,
                            [currentSet.id]: !prev[currentSet.id],
                          }))
                        }
                      >
                        <span aria-hidden="true">{favorites[currentSet.id] ? '★' : '☆'}</span>
                        {favorites[currentSet.id] ? '已典藏' : '典藏'}
                      </button>
                    </div>
                  </div>

                  <div className="gp-price-card">
                    <div className="gp-price-top">
                      <div className="gp-price-figure">
                        <span className="gp-price-currency">¥</span>
                        <strong>{packageInfo.price}</strong>
                        <span className="gp-price-unit">
                          / 件（1-5 件 ¥{packageInfo.price} · 6-10 件 ¥598）
                        </span>
                      </div>
                      <span className="gp-price-pill">{selectedTier.badge}</span>
                    </div>
                    <p className="gp-price-spec">{selectedTier.spec} · 每满 5 件加 ¥299（1-5 件 ¥299 · 6-10 件 ¥598）</p>
                    <div className="gp-price-steps">
                      <span><i>01</i> 选定套系画幅</span>
                      <span><i>02</i> 上传双人正脸照</span>
                      <span><i>03</i> 72h 精修全交付</span>
                    </div>
                  </div>

                  <div className="gp-offer-intro">
                    <p>{gallerySetIntro(currentSet)}</p>
                  </div>

                  <div className="gp-customizer">
                    <div className="gp-option-group">
                      <span className="gp-option-label">出片画幅偏好 · ASPECT RATIO</span>
                      <div className="gp-aspect-pills">
                        {ASPECT_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`gp-aspect-btn${aspectChoice === opt.id ? ' is-selected' : ''}`}
                            onClick={() => setAspectChoice(opt.id)}
                          >
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                      <p className="gp-aspect-note">✦ {selectedAspect.note}（成片交付时支持免费衍生裁切）</p>
                    </div>
                  </div>

                  <ul className="gp-deliverables">
                    <li><span>✦</span> 双人面部骨相与光影 1:1 自然融合</li>
                    <li><span>✦</span> 高清无水印精修底片全送，无二次消费</li>
                    <li><span>✦</span> 专属光影顾问 1 对 1 跟进细节微调</li>
                    <li><span>✦</span> 同套视觉可直接延展为 AI 婚礼电影</li>
                  </ul>

                  <div className="gp-actions-bar">
                    <button
                      type="button"
                      className="gp-advisor-btn"
                      onClick={() =>
                        setOfferHint(
                          '✦ 婚纱顾问「曜境科技 小田」在线（电话 / 微信同号：16663091688），点击右侧「生成定制甄选单」即可一键保存产品清单图发送顾问对接。',
                        )
                      }
                    >
                      ☏ 顾问咨询
                    </button>
                    <button
                      type="button"
                      className={`btn btn-ghost gp-cart-btn${isInCart(currentSet) ? ' is-added' : ''}`}
                      aria-pressed={isInCart(currentSet)}
                      onClick={() => {
                        const nowAdded = toggleSetCart(currentSet, selectedTier, selectedAspect)
                        setOfferHint(
                          nowAdded
                            ? `✦ 已将「${currentSet.title} · ${selectedTier.name}」加入甄选车（${selectedTier.qty || 1} 件），再次点击可取消`
                            : `已将「${currentSet.title}」移出甄选车`,
                        )
                      }}
                    >
                      <span className="sel-default">
                        {isInCart(currentSet) ? '✓ 已甄选' : '+ 加入甄选车'}
                      </span>
                      {isInCart(currentSet) && <span className="sel-cancel">✕ 取消甄选</span>}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary gp-buy-btn"
                      onClick={() => {
                        const item = buildSetCartItem(currentSet, selectedTier, selectedAspect)
                        if (onQuickCheckout) {
                          onQuickCheckout(item)
                        } else {
                          onAddToCart?.(item)
                        }
                      }}
                    >
                      生成定制甄选单 · {selectedTier.qty || 1} 件 ↗
                    </button>
                  </div>

                  {offerHint && (
                    <p className="gp-offer-hint" role="status">
                      {offerHint}
                    </p>
                  )}
                </aside>
              </div>

              {/* 套系完整长卷与更多同调样片 */}
              <section className="gp-storyboard" aria-label="套系完整样片与同调推荐">
                <div className="gp-storyboard-head">
                  <span>STORYBOARD & MORE FRAMES · 完整套系与精选光影</span>
                  <p>向下浏览「{currentSet.title}」其余样片与相近美学推荐</p>
                </div>

                <div className="gp-storyboard-grid">
                  {galleryDetailPhotos(currentSet).map((id, index) => {
                    const sameIdx = currentSet.images.indexOf(id)
                    const isSameSet = sameIdx >= 0
                    const work = galleryWorks.find((w) => w.id === id)
                    const targetSetId = work?.setId || currentSet.id
                    const labelTitle = isSameSet
                      ? `${currentSet.title} · 分镜 ${pad(sameIdx + 1)}`
                      : work?.title || `推荐作品 ${pad(id)}`

                    return (
                      <button
                        type="button"
                        className="gp-offer-photo is-clickable"
                        key={`${id}-${index}`}
                        onClick={() => {
                          if (isSameSet) {
                            setActiveFrameIdx(sameIdx)
                            readerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
                          } else {
                            changeSet(targetSetId)
                          }
                        }}
                      >
                        <div className="gp-offer-photo-media">
                          <img
                            src={galleryImage(id)}
                            alt={labelTitle}
                            loading="lazy"
                            draggable="false"
                          />
                        </div>
                        <div className="gp-offer-photo-cap">
                          <span>{labelTitle}</span>
                          <small>{isSameSet ? '查看分镜 ↗' : '进入套系 ↗'}</small>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="gp-related">
                  <div className="gp-related-head">
                    <span>SIMILAR COLLECTIONS · 继续探索相近套系</span>
                  </div>
                  <div className="gp-related-grid">
                    {relatedSets.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="gp-related-card"
                        onClick={() => changeSet(item.id)}
                      >
                        <img src={galleryImage(item.images[0])} alt={item.title} loading="lazy" />
                        <div className="gp-related-info">
                          <small>{galleryCategoryLabel(item.category)} · {pad(item.images.length)} 帧</small>
                          <b>{item.title}</b>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <p className="gp-reader-end">— ORILUX HAUTE ARCHIVE · END OF COLLECTION —</p>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
