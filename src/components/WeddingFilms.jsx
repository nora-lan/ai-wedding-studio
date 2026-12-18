import { useEffect, useRef, useState } from 'react'
import {
  ALL_FILM_PLANS,
  FILM_PLANS,
  FILM_TYPES,
  FILM_WORKS,
  getFilmGiftLabel,
  getFilmGiftSummary,
} from '../data/filmPricing.js'
import { useDragScroll } from '../hooks/useDragScroll.js'
import { useSwipeGesture } from '../hooks/useSwipeGesture.js'

const filterOptions = [
  { id: 'all', label: '全部作品', sub: '06' },
  { id: 'teaser', label: '微光请柬' },
  { id: 'overture', label: '花影序曲' },
  { id: 'signature', label: '誓言纪事' },
  { id: 'odyssey', label: '星海漫游' },
  { id: 'couture', label: '永恒序章' },
  { id: 'grand', label: '传世史诗' },
]

function formatNumber(amount) {
  return Number(amount).toLocaleString('zh-CN')
}

// 固定价作品（如花影序曲）专用的一价全包方案：不再区分模板款/定制款档位
const FIXED_PRICE_PLAN = {
  id: 'fixed',
  type: 'fixed',
  typeLabel: '一价全包',
  name: '一价全包 · 固定价方案',
  durationLabel: '一价全包',
  giftPhotosLabel: '',
  revisionLabel: '含免费修改',
}
const getFixedPlan = (work) =>
  work.fixedPrice
    ? {
        ...FIXED_PRICE_PLAN,
        price: work.fixedPrice,
        giftPhotosLabel: getFilmGiftSummary(work),
      }
    : null

export default function WeddingFilms({
  initialFilmId = null,
  onBack,
  onToggleCart,
  onAddToCart,
  onQuickCheckout,
  cart = [],
}) {
  const initialFilm = initialFilmId
    ? FILM_WORKS.find(
        (item) => item.id === initialFilmId && !item.isGift && !item.fixedPrice,
      ) || null
    : null

  // 规格选配弹窗内的两步选择状态：先选类型（模板款 / 定制款），再选具体方案套餐
  const [selectedType, setSelectedType] = useState('template')
  const [planByType, setPlanByType] = useState({
    template: 'tpl-45s',
    custom: 'cus-2m',
  })

  const [activeFilter, setActiveFilter] = useState('all')
  const [playingId, setPlayingId] = useState(null)
  const [controlsId, setControlsId] = useState(null)
  // skuModal: { film, intent: 'cart' | 'buy' | 'detail' } | null
  const [skuModal, setSkuModal] = useState(() =>
    initialFilm ? { film: initialFilm, intent: 'detail' } : null,
  )
  const [theaterFilm, setTheaterFilm] = useState(null)
  const [bookingState, setBookingState] = useState(null) // { film, plan }
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({ name: '', contact: '', weddingDate: '', note: '' })
  const videoRefs = useRef({})
  const { ref: filterRef, dragHandlers } = useDragScroll()

  const detailFilm = skuModal?.film || null
  const modalIntent = skuModal?.intent || 'detail'

  const currentTypePlans = FILM_PLANS[selectedType] || FILM_PLANS.template
  const activePlanId = planByType[selectedType]
  const activePlan =
    currentTypePlans.find((item) => item.id === activePlanId) || currentTypePlans[0]

  const chooseType = (typeId) => {
    setSelectedType(typeId)
  }

  const choosePlan = (plan) => {
    setSelectedType(plan.type)
    setPlanByType((prev) => ({ ...prev, [plan.type]: plan.id }))
  }

  const visibleFilms =
    activeFilter === 'all'
      ? FILM_WORKS
      : FILM_WORKS.filter((item) => item.id === activeFilter)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // 滑动进入视口自动静音循环播放；离开视口自动暂停；点击视频后才展开原生控制条并开启原声
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const hasModal = Boolean(skuModal || theaterFilm || bookingState)
    if (hasModal) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          const id = video.dataset.filmId
          if (!id) return
          if (entry.isIntersecting) {
            if (controlsId !== id) {
              video.muted = true
            }
            video.play().catch(() => {})
          } else {
            if (!video.paused) video.pause()
            setControlsId((prev) => (prev === id ? null : prev))
          }
        })
      },
      { threshold: 0.45 },
    )

    visibleFilms.forEach((film) => {
      const node = videoRefs.current[film.id]
      if (node) observer.observe(node)
    })

    return () => observer.disconnect()
  }, [activeFilter, bookingState, controlsId, skuModal, theaterFilm, visibleFilms])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSkuModal(null)
        setTheaterFilm(null)
        setBookingState(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    const hasModal = Boolean(skuModal || theaterFilm || bookingState)
    if (hasModal) document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [skuModal, theaterFilm, bookingState])

  const pauseAllInlineVideos = (exceptId = null) => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== exceptId && el && !el.paused) {
        el.pause()
      }
    })
  }

  const getWorkAllKeys = (workId) => [
    `film:${workId}`,
    `film:${workId}:fixed`,
    ...ALL_FILM_PLANS.map((p) => `film:${workId}:${p.id}`),
  ]

  const getWorkExactKey = (workId, planId) => `film:${workId}:${planId}`

  // 固定价作品始终使用独立且唯一的 key，避免与历史档位方案重复计费
  const getWorkCartKey = (work) =>
    work.fixedPrice ? getWorkExactKey(work.id, 'fixed') : null

  const getCartEntryForWork = (work) => {
    const keys = getWorkAllKeys(work.id)
    return cart.find((entry) => keys.includes(entry.key)) || null
  }

  const getCartPlanForWork = (work) => {
    const prefix = `film:${work.id}:`
    const found = cart.find((entry) => entry.key.startsWith(prefix))
    if (!found) return null
    const planId = found.key.slice(prefix.length)
    return ALL_FILM_PLANS.find((p) => p.id === planId) || null
  }

  const isWorkInCart = (work) => Boolean(getCartEntryForWork(work))

  const isExactPlanInCart = (work, plan = activePlan) =>
    cart.some((entry) => entry.key === getWorkExactKey(work.id, plan.id))

  const buildFilmCartItem = (work, plan = activePlan) => {
    if (work.fixedPrice) {
      return {
        key: getWorkExactKey(work.id, 'fixed'),
        kind: 'film',
        name: `${work.title}（一价全包）`,
        subtitle: `固定价 ¥${formatNumber(work.fixedPrice)} · ${plan.giftPhotosLabel} · ${plan.revisionLabel} · 16:9＋9:16双版`,
        price: work.fixedPrice,
        giftPhotoSets: work.giftPhotoSets || 0,
      }
    }
    return {
      key: getWorkExactKey(work.id, plan.id),
      kind: 'film',
      name: `${work.title}（${plan.type === 'template' ? '模板款' : '定制款'} · ${plan.durationLabel}）`,
      subtitle: `${plan.name} · ${plan.giftPhotosLabel} · ${plan.revisionLabel} · 16:9＋9:16双版`,
      price: plan.price,
    }
  }

  // 打开淘宝/京东式规格选配弹窗；若该作品已有选定套餐在车内，自动同步回显其已选类型与档位
  const openSkuPicker = (film, intent = 'detail') => {
    pauseAllInlineVideos()
    setPlayingId(null)
    setTheaterFilm(null)
    const existingPlan = getCartPlanForWork(film)
    if (existingPlan) {
      setSelectedType(existingPlan.type)
      setPlanByType((prev) => ({ ...prev, [existingPlan.type]: existingPlan.id }))
    }
    setSkuModal({ film, intent })
  }

  // 固定价作品：不弹规格窗，直接按其固定价一价全包加入甄选车（已在车内则保持，不重复加购）
  const addFixedWorkToCart = (work) => {
    if (!onToggleCart && !onAddToCart) return
    if (isWorkInCart(work)) return
    const item = buildFilmCartItem(work, getFixedPlan(work))
    if (onToggleCart) {
      onToggleCart(item, getWorkAllKeys(work.id))
    } else {
      onAddToCart?.(item)
    }
  }

  // 卡片上点击「+ 甄选车 / ✓ 已甄选」：固定价作品直接加购/取消；其余弹出规格选配窗选方案
  const handleCardCartClick = (work) => {
    if (work.fixedPrice) {
      if (isWorkInCart(work)) {
        const existingEntry = getCartEntryForWork(work)
        onToggleCart?.(existingEntry, getWorkAllKeys(work.id))
      } else {
        addFixedWorkToCart(work)
      }
      return
    }
    if (isWorkInCart(work)) {
      const existingEntry = getCartEntryForWork(work)
      onToggleCart?.(
        existingEntry || buildFilmCartItem(work, activePlan),
        getWorkAllKeys(work.id),
      )
      return
    }
    openSkuPicker(work, 'cart')
  }

  // 在规格弹窗内确认加入甄选车
  const confirmAddCartFromModal = (work, plan = activePlan) => {
    const item = buildFilmCartItem(work, plan)
    if (onToggleCart) {
      if (isExactPlanInCart(work, plan)) {
        // 已是完全相同规格：若为 detail 双按钮态则支持取消甄选，若为 cart 单确认态则直接收起弹窗
        if (modalIntent === 'detail') {
          onToggleCart(item, [item.key])
        } else {
          setSkuModal(null)
        }
        return
      }
      const otherKeys = getWorkAllKeys(work.id).filter((k) => k !== item.key)
      if (cart.some((entry) => otherKeys.includes(entry.key))) {
        onToggleCart(item, otherKeys)
      }
      onToggleCart(item, [item.key])
    } else {
      onAddToCart?.(item)
    }
    if (modalIntent === 'cart') {
      setSkuModal(null)
    }
  }

  // 在规格弹窗内确认方案并立即结算
  const confirmBuyFromModal = (work, plan = activePlan) => {
    pauseAllInlineVideos()
    setPlayingId(null)
    setSkuModal(null)
    setTheaterFilm(null)
    if (onQuickCheckout) {
      onQuickCheckout(buildFilmCartItem(work, plan))
      return
    }
    setSubmitted(false)
    setBookingState({ film: work, plan })
  }

  const detailIndex = detailFilm
    ? FILM_WORKS.findIndex((item) => item.id === detailFilm.id)
    : -1

  const stepDetailFilm = (delta) => {
    setSkuModal((prev) => {
      if (!prev?.film) return null
      const idx = FILM_WORKS.findIndex((item) => item.id === prev.film.id)
      if (idx < 0) return prev
      // 翻页跳过赠品与固定价作品，避免它们进入多档位方案弹窗
      const selectable = FILM_WORKS.filter((item) => !item.isGift && !item.fixedPrice)
      const cur = selectable.findIndex((item) => item.id === prev.film.id)
      if (cur < 0) return prev
      const nextFilm = selectable[(cur + delta + selectable.length) % selectable.length]
      return { ...prev, film: nextFilm }
    })
  }

  const { dragRef: schemeDragRef, swipeHandlers: schemeSwipeHandlers } = useSwipeGesture({
    onSwipeLeft: () => stepDetailFilm(1),
    onSwipeRight: () => stepDetailFilm(-1),
    threshold: 38,
    damping: 0.36,
    minOffset: -76,
    maxOffset: 76,
    disabled: !detailFilm,
  })

  const openTheater = (film) => {
    pauseAllInlineVideos()
    setPlayingId(null)
    setSkuModal(null)
    setTheaterFilm(film)
  }

  const handleCardPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    event.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`)
    event.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  const handleBookingSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section className="films-page" aria-label="AI 婚礼视频作品与定制选配">
      <div className="films-shell">
        <div className="films-topbar">
          <button type="button" className="films-back" onClick={onBack}>
            <span aria-hidden="true">←</span> 返回首页
          </button>
        </div>

        <header className="films-hero">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            AI WEDDING CINEMA · 婚礼电影高定系列
            <span className="eyebrow-line" />
            2026 EDITION
          </div>
          <h1>
            光影誓言，<em>一价全包。</em>
          </h1>
          <p className="films-lead">
            固定标价 · 横竖双版成片并赠精修写真，<strong>「微光请柬」</strong>随套餐免费赠送。
          </p>
        </header>

        <div
          className="films-filters"
          role="tablist"
          aria-label="按样片风格筛选"
          ref={filterRef}
          {...dragHandlers}
        >
          {filterOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === option.id}
              className={`filter-pill${activeFilter === option.id ? ' is-active' : ''}`}
              onClick={(event) => {
                setActiveFilter(option.id)
                const bar = filterRef.current
                const el = event.currentTarget
                if (bar && el) {
                  const br = bar.getBoundingClientRect()
                  const er = el.getBoundingClientRect()
                  const offset = er.left - br.left - (br.width - er.width) / 2
                  if (Math.abs(offset) > 8) bar.scrollBy({ left: offset, behavior: 'smooth' })
                }
              }}
            >
              <span>{option.label}</span>
              {option.sub && <small>{option.sub}</small>}
            </button>
          ))}
        </div>

        <div className={`films-grid${visibleFilms.length === 1 ? ' is-single' : ''}`}>
          {visibleFilms.map((film, idx) => {
            const inCart = isWorkInCart(film)
            const chosenPlan = getCartPlanForWork(film)
            const isPlaying = playingId === film.id
            const showControls = controlsId === film.id
            const canSelect = Boolean(onToggleCart || onAddToCart) && !film.isGift
            const isGift = Boolean(film.isGift)
            return (
              <article
                key={film.id}
                style={{ '--stagger': idx }}
                onPointerMove={handleCardPointerMove}
                className={`film-card${film.featured ? ' is-featured' : ''}${isGift ? ' is-gift' : ''}`}
              >
                <div className="film-card-glow" aria-hidden="true" />
                <div
                  className={`film-media${isPlaying ? ' is-playing' : ''}${showControls ? ' has-controls' : ''}`}
                  onClick={() => {
                    if (showControls) return
                    setControlsId(film.id)
                    pauseAllInlineVideos(film.id)
                    const v = videoRefs.current[film.id]
                    if (v) {
                      v.muted = false
                      v.play().catch(() => {})
                    }
                  }}
                >
                  <video
                    ref={(node) => {
                      videoRefs.current[film.id] = node
                    }}
                    data-film-id={film.id}
                    src={film.video}
                    controls={showControls}
                    muted={!showControls}
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => {
                      if (showControls) pauseAllInlineVideos(film.id)
                      setPlayingId(film.id)
                    }}
                    onPause={() => {
                      setPlayingId((prev) => (prev === film.id ? null : prev))
                    }}
                  />
                  <div className="film-media-badges">
                    <span className="film-badge">{film.badge}</span>
                    {isGift && <span className="film-gift-badge">✦ 赠品</span>}
                  </div>
                  {!showControls && (
                    <span className="film-duration is-corner">▶ {film.sampleDuration}</span>
                  )}
                  <button
                    type="button"
                    className="film-expand"
                    onClick={(e) => {
                      e.stopPropagation()
                      openTheater(film)
                    }}
                    aria-label={`影院模式播放 ${film.title}`}
                  >
                    影院模式 ↗
                  </button>
                </div>

                <div className="film-body">
                  <div className="film-heading">
                    <h2>{film.title}</h2>
                    {isGift ? (
                      <span className="film-price-serif is-gift">赠品</span>
                    ) : film.fixedPrice ? (
                      <strong className="film-price-serif">¥{formatNumber(film.fixedPrice)}</strong>
                    ) : (
                      <button
                        type="button"
                        className={`film-details-toggle${chosenPlan ? ' is-chosen' : ''}`}
                        aria-haspopup="dialog"
                        onClick={() => openSkuPicker(film, 'detail')}
                      >
                        <span>
                          {chosenPlan
                            ? `${chosenPlan.type === 'template' ? '模板款' : '定制款'}·${chosenPlan.durationLabel}`
                            : '方案明细'}
                        </span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    )}
                  </div>

                  <p className="film-card-summary">
                    {film.subtitle} · {film.scene}
                    {isGift ? '，随套餐免费赠送。' : '，固定标价一价全包。'}
                  </p>

                  <div className="film-card-divider" aria-hidden="true" />

                  {isGift ? (
                    <div className="film-gift-note">✦ {film.giftNote}，选定婚礼电影套餐即免费获赠</div>
                  ) : (
                    <>
                      <div className="film-actions">
                        {canSelect && (
                          <button
                            type="button"
                            className={`film-cart-btn${inCart ? ' is-added' : ''}`}
                            aria-pressed={inCart}
                            onClick={() => handleCardCartClick(film)}
                            aria-label={`${inCart ? '取消甄选：' : '为 '}${film.title}${inCart ? '' : ' 选择方案并加入甄选车'}`}
                          >
                            <span className="sel-default">{inCart ? '✓ 已甄选' : '+ 甄选车'}</span>
                            {inCart && <span className="sel-cancel">✕ 取消甄选</span>}
                          </button>
                        )}
                        <button
                          type="button"
                          className={`btn ${film.featured ? 'btn-primary' : 'btn-ghost'} film-select-btn`}
                          onClick={() =>
                            film.fixedPrice
                              ? addFixedWorkToCart(film)
                              : openSkuPicker(film, 'buy')
                          }
                        >
                          {film.fixedPrice ? '固定标价 · 一价全包' : '立即定制'}
                        </button>
                      </div>
                      <p className="film-card-footnote">
                        含免费修改 · {getFilmGiftSummary(film)} · 16:9＋9:16 双版 · 零隐形消费
                      </p>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        <section className="films-process" aria-label="定制流程">
          <div className="process-item">
            <span>01</span>
            <h3>试看心仪样片风格</h3>
            <p>浏览六大主题婚礼样片，可进入「影院模式」大屏试看你喜欢的成片风格。</p>
          </div>
          <div className="process-item">
            <span>02</span>
            <h3>标价直选，一键甄选</h3>
            <p>每支作品均为固定标价，点击「+ 甄选车」或「立即甄选」即按标价加入，无需再选类型与档位；微光请柬随套餐免费赠送。</p>
          </div>
          <div className="process-item">
            <span>03</span>
            <h3>双版母带与写真一价全包</h3>
            <p>标配婚礼大屏横版 16:9 ＋ 手机竖版 9:16 高清成片与赠送精修写真，一价全包绝无二次消费。</p>
          </div>
        </section>
      </div>

      {/* 淘宝/京东式两步规格选配弹窗（点击「+ 甄选车」「立即定制」或「方案明细」时弹出） */}
      {detailFilm && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${detailFilm.title} 选择方案套餐`}
          onClick={() => setSkuModal(null)}
        >
          <div
            ref={schemeDragRef}
            className="scheme-modal is-sku-sheet"
            onClick={(event) => event.stopPropagation()}
            {...schemeSwipeHandlers}
          >
            <div className="sku-sheet-scroll">
              <div className="scheme-swipe-bar">
              <button type="button" onClick={() => stepDetailFilm(-1)} aria-label="上一支作品">
                ‹ 上一支
              </button>
              <span>
                ⇄ 左右滑动切换作品 ({String(detailIndex + 1).padStart(2, '0')}/0
                {FILM_WORKS.length})
              </span>
              <button type="button" onClick={() => stepDetailFilm(1)} aria-label="下一支作品">
                下一支 ›
              </button>
            </div>

            {/* 顶部商品规格汇总头（电商 SKU 头部样式：当前作品 + 实时选中价格 + 已选规格摘要） */}
            <header className="sku-sheet-head">
              <div className="sku-sheet-summary">
                <div className="scheme-kicker-row">
                  <span className="film-tier">{detailFilm.tier}</span>
                  <span className="scheme-badge">{detailFilm.badge}</span>
                </div>
                <h3>
                  {detailFilm.title} <em>· {detailFilm.subtitle}</em>
                </h3>
                <div className="sku-live-price-row">
                  <div className="film-price">
                    <span className="currency">¥</span>
                    <strong>{formatNumber(activePlan.price)}</strong>
                    <span className="unit">/ 套（一价全包）</span>
                  </div>
                  <button
                    type="button"
                    className="sku-preview-link"
                    onClick={() => openTheater(detailFilm)}
                  >
                    ▶ 试看样片 ({detailFilm.sampleDuration})
                  </button>
                </div>
                <p className="sku-selected-caption">
                  已选规格：
                  <strong>
                    {selectedType === 'template' ? '模板款' : '定制款'} · {activePlan.name}（
                    {activePlan.giftPhotosLabel} · {activePlan.revisionLabel}）
                  </strong>
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSkuModal(null)}
                aria-label="关闭规格弹窗"
              >
                ✕
              </button>
            </header>

            {/* 第一步：选择制作类型（模板款 vs 定制款） */}
            <div className="sku-section">
              <div className="sku-section-title">
                <span className="sku-step-pill">01</span>
                <b>选择制作类型</b>
              </div>
              <div className="sku-type-grid" role="tablist" aria-label="选择视频制作类型">
                {FILM_TYPES.map((typeItem) => {
                  const isSelected = selectedType === typeItem.id
                  return (
                    <button
                      key={typeItem.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`sku-type-card${isSelected ? ' is-selected' : ''}`}
                      onClick={() => chooseType(typeItem.id)}
                    >
                      <div className="sku-type-row">
                        <b>{typeItem.label}</b>
                        <span className="sku-type-tag">{typeItem.badge}</span>
                      </div>
                      <small>{typeItem.summary}</small>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 第二步：选择具体方案套餐（对应类型下的 3 档套餐） */}
            <div className="sku-section">
              <div className="sku-section-title">
                <span className="sku-step-pill">02</span>
                <b>选择{selectedType === 'template' ? '模板款' : '定制款'}方案套餐</b>
                <small>套餐内均含免费赠送精修 AI 婚礼写真</small>
              </div>
              <div className="sku-plan-grid" role="radiogroup" aria-label="选择方案套餐">
                {currentTypePlans.map((plan) => {
                  const isSelected = activePlan.id === plan.id
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`sku-plan-card${isSelected ? ' is-selected' : ''}${plan.recommended ? ' is-recommended' : ''}`}
                      onClick={() => choosePlan(plan)}
                    >
                      <div className="sku-plan-top">
                        <span className="sku-plan-badge">
                          {plan.recommended ? '★ 主推' : plan.badge}
                        </span>
                        <strong className="sku-plan-price">¥{formatNumber(plan.price)}</strong>
                      </div>
                      <b className="sku-plan-name">{plan.name}</b>
                      <span className="sku-plan-gift">🎁 {plan.giftPhotosLabel}</span>
                      <small className="sku-plan-sub">
                        {plan.scenesCount} · {plan.revisionLabel}
                      </small>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 当前选中方案的 7 项报价单透明承诺明细 */}
            <div className="scheme-deliverables is-sku-clauses">
              <span className="scheme-section-label">
                当前已选方案权益与报价单承诺明细
              </span>
              <ul className="scheme-clauses-list">
                <li>
                  <span className="scheme-check" aria-hidden="true">01</span>
                  <span>
                    <strong>时长 / 场景 / 镜头：</strong>
                    {activePlan.durationLabel}成片 · {activePlan.shotsSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">02</span>
                  <span>
                    <strong>旁白配音与配乐：</strong>
                    {activePlan.audioSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">03</span>
                  <span>
                    <strong>赠送 AI 婚礼写真：</strong>
                    {activePlan.giftPhotosSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">04</span>
                  <span>
                    <strong>交付版本与格式：</strong>
                    {activePlan.formatSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">05</span>
                  <span>
                    <strong>修改次数与升级规则：</strong>
                    {activePlan.revisionSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">06</span>
                  <span>
                    <strong>交付工期与档期：</strong>
                    {activePlan.scheduleSpec}
                  </span>
                </li>
                <li>
                  <span className="scheme-check" aria-hidden="true">07</span>
                  <span>
                    <strong>一价全包承诺：</strong>
                    {activePlan.allInclusiveNote}
                  </span>
                </li>
              </ul>
            </div>
            </div>

            {/* 底部固定确认栏：按入口意图常驻呈现（无需滚到底即可直接点确认加购或去结算） */}
            <footer className="scheme-modal-foot">
              {modalIntent === 'cart' ? (
                <button
                  type="button"
                  className="btn btn-primary scheme-book-btn"
                  onClick={() => confirmAddCartFromModal(detailFilm, activePlan)}
                >
                  确定加入甄选车（{selectedType === 'template' ? '模板款' : '定制款'} ·{' '}
                  {activePlan.durationLabel} · ¥{formatNumber(activePlan.price)}）
                </button>
              ) : modalIntent === 'buy' ? (
                <button
                  type="button"
                  className="btn btn-primary scheme-book-btn"
                  onClick={() => confirmBuyFromModal(detailFilm, activePlan)}
                >
                  确定方案 · 生成定制甄选单（¥{formatNumber(activePlan.price)}）↗
                </button>
              ) : (
                <>
                  {(onToggleCart || onAddToCart) && (
                    <button
                      type="button"
                      className={`btn btn-ghost scheme-cart-btn${isExactPlanInCart(detailFilm, activePlan) ? ' is-added' : ''}`}
                      aria-pressed={isExactPlanInCart(detailFilm, activePlan)}
                      onClick={() => confirmAddCartFromModal(detailFilm, activePlan)}
                    >
                      <span className="sel-default">
                        {isExactPlanInCart(detailFilm, activePlan)
                          ? '✓ 已甄选此方案'
                          : '+ 加入甄选车'}
                      </span>
                      {isExactPlanInCart(detailFilm, activePlan) && (
                        <span className="sel-cancel">✕ 取消甄选</span>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary scheme-book-btn"
                    onClick={() => confirmBuyFromModal(detailFilm, activePlan)}
                  >
                    立即定制 · 生成甄选单 ↗
                  </button>
                </>
              )}
            </footer>
          </div>
        </div>
      )}

      {/* 影院大屏试看弹窗（不前置展示价格，点击加购或立即定制同样进入规格选配窗） */}
      {theaterFilm && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${theaterFilm.title} 影院预览`}
          onClick={() => setTheaterFilm(null)}
        >
          <div className="theater-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="film-tier">{theaterFilm.tier}</span>
                <h3>
                  {theaterFilm.title} · {theaterFilm.subtitle}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setTheaterFilm(null)}
                aria-label="关闭预览"
              >
                ✕
              </button>
            </div>
            <div className="theater-player">
              <video src={theaterFilm.video} controls autoPlay playsInline />
              <div className="film-watermark is-theater" aria-hidden="true">
                <span>ORILUX · 曜境光影</span>
                <small>AI WEDDING FILM · 4K MASTER</small>
              </div>
            </div>

            <div className="theater-details">
              <p className="theater-desc">{theaterFilm.description}</p>

              <div className="theater-specs">
                {theaterFilm.fixedPrice ? (
                  <>
                    <span>¥{formatNumber(theaterFilm.fixedPrice)} 一价全包</span>
                    <i aria-hidden="true">·</i>
                    <span>不区分模板 / 定制档位</span>
                    {getFilmGiftLabel(theaterFilm) && (
                      <>
                        <i aria-hidden="true">·</i>
                        <span>{getFilmGiftLabel(theaterFilm)}</span>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <span>支持模板款极速出片</span>
                    <i aria-hidden="true">·</i>
                    <span>支持按分钟专属定制</span>
                    <i aria-hidden="true">·</i>
                    <span>套餐均赠精修 AI 婚礼写真</span>
                  </>
                )}
              </div>
            </div>

            <div className="theater-foot">
              {theaterFilm.isGift ? (
                <div className="theater-gift-note">
                  ✦ {theaterFilm.giftNote} · 选定任意婚礼电影套餐即免费获赠此风格成片
                </div>
              ) : theaterFilm.fixedPrice ? (
                <>
                  <div className="theater-price-wrap">
                    <span className="theater-price-note">
                      ✦ ¥{formatNumber(theaterFilm.fixedPrice)} 一价全包 · {getFilmGiftSummary(theaterFilm)} · 无隐形消费
                    </span>
                  </div>
                  <div className="theater-cta-group">
                    {(onToggleCart || onAddToCart) && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleCardCartClick(theaterFilm)}
                      >
                        {isWorkInCart(theaterFilm) ? '✓ 已甄选' : '+ 甄选车'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        addFixedWorkToCart(theaterFilm)
                        setTheaterFilm(null)
                      }}
                    >
                      立即甄选 · ¥{formatNumber(theaterFilm.fixedPrice)} <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="theater-price-wrap">
                    <span className="theater-price-note">
                      ✦ 点击右侧按钮即可选择「模板款」或「定制款」方案套餐
                    </span>
                  </div>
                  <div className="theater-cta-group">
                    {(onToggleCart || onAddToCart) && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => openSkuPicker(theaterFilm, 'cart')}
                      >
                        + 甄选车
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openSkuPicker(theaterFilm, 'buy')}
                    >
                      立即定制 <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {bookingState && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`预约 ${bookingState.film.title}`}
          onClick={() => setBookingState(null)}
        >
          <div className="booking-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="film-tier">定制预约 · {bookingState.plan.typeLabel}</span>
                <h3>
                  {bookingState.film.title} · {bookingState.plan.name}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setBookingState(null)}
                aria-label="关闭弹窗"
              >
                ✕
              </button>
            </div>

            <div className="booking-summary">
              <div>
                <strong>
                  {bookingState.film.title}（{bookingState.plan.name}）
                </strong>
                <span>
                  {bookingState.plan.durationLabel} · {bookingState.plan.giftPhotosLabel}
                </span>
              </div>
              <div className="film-price">
                <span className="currency">¥</span>
                <strong>{formatNumber(bookingState.plan.price)}</strong>
              </div>
            </div>

            {submitted ? (
              <div className="booking-success">
                <p className="success-kicker">预约已提交</p>
                <h4>已收到您的定制意向</h4>
                <p>
                  顾问将在 2 小时内通过 <strong>{formData.contact || '您预留的联系方式'}</strong>{' '}
                  与您确认「{bookingState.film.title} · {bookingState.plan.name}」排期与素材上传方式。
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setBookingState(null)}
                >
                  完成并返回
                </button>
              </div>
            ) : (
              <form className="booking-form" onSubmit={handleBookingSubmit}>
                <label>
                  新人称呼
                  <input
                    type="text"
                    required
                    placeholder="例如：林先生 & 苏女士"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, name: event.target.value }))
                    }
                  />
                </label>
                <label>
                  微信号 / 手机号
                  <input
                    type="text"
                    required
                    placeholder="用于发送方案预览与成片"
                    value={formData.contact}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, contact: event.target.value }))
                    }
                  />
                </label>
                <label>
                  预计婚期（选填）
                  <input
                    type="date"
                    value={formData.weddingDate}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, weddingDate: event.target.value }))
                    }
                  />
                </label>
                <label>
                  期望风格或备注（选填）
                  <textarea
                    rows="3"
                    placeholder="例如：按模板快速出片，或希望定制草原雪山旅拍剧情..."
                    value={formData.note}
                    onChange={(event) =>
                      setFormData((prev) => ({ ...prev, note: event.target.value }))
                    }
                  />
                </label>
                <button type="submit" className="btn btn-primary booking-submit">
                  提交预约意向 · ¥{formatNumber(bookingState.plan.price)}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
