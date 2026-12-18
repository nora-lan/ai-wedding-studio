import { useEffect, useMemo, useState } from 'react'
import { catalogs, catalogKeys } from '../data/catalog.js'
import {
  formatPrice,
  marketInsight,
  packages,
  stylePrice,
  PHOTO_PRICE_BRIEF,
} from '../data/packages.js'
import { useDragScroll } from '../hooks/useDragScroll.js'
import { useSwipeGesture } from '../hooks/useSwipeGesture.js'
import '../styles-page.css'

export default function StylesPage({
  gender = 'women',
  onSwitch,
  onBack,
  onToggleCart,
  onAddToCart,
  onOpenCart,
  cart = [],
  embedded = false,
}) {
  const catalog = catalogs[gender] ?? catalogs.women
  const [active, setActive] = useState('all')
  const [selected, setSelected] = useState(null)
  const [overflowing, setOverflowing] = useState(false)
  const { ref: filterRef, dragHandlers } = useDragScroll()

  // 只有分类栏真的放不下时，才显示箭头与拖动提示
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
  }, [gender, filterRef])

  const visible = useMemo(
    () =>
      active === 'all'
        ? catalog.items
        : catalog.items.filter((item) => item.category === active),
    [active, catalog],
  )

  const labelOf = (id) => catalog.categories.find((category) => category.id === id)?.label ?? ''
  const styleKey = (id) => `style:${gender}:${id}`
  const isInCart = (key) => cart.some((entry) => entry.key === key)

  const toggleFn = onToggleCart || onAddToCart

  const addStyle = (item) => {
    toggleFn?.({
      key: styleKey(item.id),
      kind: 'style',
      name: item.name,
      subtitle: `${catalog.label} · ${labelOf(item.category)} · ${PHOTO_PRICE_BRIEF} · 5 套 / 50 张照片 / 15 张精修`,
      image: catalog.image(item.id),
      price: stylePrice,
    })
  }

  const addPackage = (pkg) => {
    toggleFn?.({
      key: `pkg:${pkg.id}`,
      kind: 'package',
      name: pkg.name,
      subtitle: `${pkg.sets} 套造型 · ${pkg.sets * 10} 张照片 · ${pkg.retouch} 张精修 · ${pkg.delivery}`,
      price: pkg.price,
    })
  }

  const currentIndex = selected ? visible.findIndex((item) => item.id === selected) : -1
  const current = currentIndex >= 0 ? visible[currentIndex] : null

  const step = (offset) => {
    if (!visible.length) return
    setSelected(visible[(currentIndex + offset + visible.length) % visible.length].id)
  }

  const { dragRef: lbDragRef, swipeHandlers: lbSwipeHandlers } = useSwipeGesture({
    onSwipeLeft: () => step(1),
    onSwipeRight: () => step(-1),
    threshold: 34,
    damping: 0.42,
    minOffset: -96,
    maxOffset: 96,
    disabled: !current,
  })

  // 预热前后相邻礼服大图，消除滑动切款解码闪烁
  useEffect(() => {
    if (currentIndex < 0 || !visible.length) return
    const prevItem = visible[(currentIndex - 1 + visible.length) % visible.length]
    const nextItem = visible[(currentIndex + 1) % visible.length]
    ;[prevItem, nextItem].forEach((it) => {
      if (it) {
        const img = new window.Image()
        img.src = catalog.image(it.id)
      }
    })
  }, [catalog, currentIndex, visible])

  const chooseCategory = (id, event) => {
    setActive(id)
    setSelected(null)
    // 选中项若在边缘被裁切，把它带回可视区
    const bar = filterRef.current
    const el = event?.currentTarget
    if (bar && el) {
      const br = bar.getBoundingClientRect()
      const er = el.getBoundingClientRect()
      const offset = er.left - br.left - (br.width - er.width) / 2
      if (Math.abs(offset) > 8) bar.scrollBy({ left: offset, behavior: 'smooth' })
    }
  }

  const scrollFilter = (direction) => {
    const bar = filterRef.current
    if (!bar) return
    bar.scrollBy({ left: direction * Math.min(360, bar.clientWidth * 0.7), behavior: 'smooth' })
  }

  useEffect(() => {
    if (selected === null) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null)
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  })

  return (
    <div className={`styles-page accent-${catalog.accent}${embedded ? ' is-embedded' : ''}`}>
      {!embedded && (
        <section className="styles-hero">
          <div className="styles-hero-glow" aria-hidden="true" />
          <div className="styles-hero-inner">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              {catalog.eyebrow}
              <span className="eyebrow-line" />
              ORILUX
            </div>

            <div className="audience-switch" role="tablist" aria-label="选择款式受众">
              {catalogKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={gender === key}
                  className={`audience-tab${gender === key ? ' is-active' : ''}`}
                  onClick={() => onSwitch?.(key)}
                >
                  <span className="audience-cn">{catalogs[key].label}</span>
                  <small>{catalogs[key].en}</small>
                </button>
              ))}
            </div>

            <h1>
              {catalog.title} <em>{catalog.titleEm}</em>
            </h1>
            <p>
              {catalog.lines[0]}
              <br className="styles-desktop-br" />
              {catalog.lines[1]}
            </p>
            <div className="styles-stats">
              <div className="styles-stat-card">
                <strong>{String(catalog.items.length).padStart(2, '0')}</strong>
                <span>款造型</span>
              </div>
              <i className="stats-divider" aria-hidden="true" />
              <div className="styles-stat-card">
                <strong>{String(catalog.categories.length - 1).padStart(2, '0')}</strong>
                <span>大系列</span>
              </div>
              <i className="stats-divider" aria-hidden="true" />
              <div className="styles-stat-card">
                <strong>AI</strong>
                <span>定制生成</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="styles-body">
        <div className="filter-wrap">
          {embedded && (
            <div className="audience-switch" role="tablist" aria-label="选择款式受众">
              {catalogKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={gender === key}
                  className={`audience-tab${gender === key ? ' is-active' : ''}`}
                  onClick={() => onSwitch?.(key)}
                >
                  <span className="audience-cn">{catalogs[key].label}</span>
                  <small>{catalogs[key].en}</small>
                </button>
              ))}
            </div>
          )}
          <div
            className="filter-bar"
            role="tablist"
            aria-label="礼服款式分类"
            ref={filterRef}
            {...dragHandlers}
          >
            {catalog.categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active === category.id}
                className={`filter-tab${active === category.id ? ' is-active' : ''}`}
                onClick={(event) => chooseCategory(category.id, event)}
              >
                <span>{category.label}</span>
                <small>{String(category.count).padStart(2, '0')}</small>
              </button>
            ))}
          </div>
          {overflowing && (
            <div className="filter-arrows">
              <button type="button" aria-label="向左浏览分类" onClick={() => scrollFilter(-1)}>‹</button>
              <button type="button" aria-label="向右浏览分类" onClick={() => scrollFilter(1)}>›</button>
            </div>
          )}
        </div>
        {overflowing && <p className="filter-hint">拖动或滑动查看全部分类 · DRAG TO EXPLORE</p>}

        <div className="dress-grid" key={`${gender}-${active}`}>
          {visible.map((item) => {
            const key = styleKey(item.id)
            const added = isInCart(key)
            return (
              <div className="dress-cell" key={item.id}>
                <button
                  type="button"
                  className="dress-card"
                  onClick={() => setSelected(item.id)}
                  aria-label={`查看 ${item.name} 大图`}
                >
                  <img src={catalog.image(item.id)} alt={item.name} loading="lazy" draggable="false" />
                  <span className="dress-no">{String(item.id).padStart(2, '0')}</span>
                  <span className="dress-view">查看大图 ↗</span>
                  <div className="dress-label">
                    <span>{labelOf(item.category)}</span>
                    <h3>{item.name}</h3>
                    <p>{item.en}</p>
                  </div>
                </button>
                <button
                  type="button"
                  className={`dress-add${added ? ' is-added' : ''}`}
                  aria-pressed={added}
                  aria-label={`${added ? '取消甄选' : '将'} ${item.name}${added ? '' : ' 加入甄选车'}`}
                  onClick={() => addStyle(item)}
                >
                  <span className="sel-default">{added ? '✓ 已甄选' : '+ 加入甄选'}</span>
                  {added && <span className="sel-cancel">✕ 取消甄选</span>}
                </button>
              </div>
            )
          })}
        </div>

        {/* 参考竞品价格表：婚纱照套系方案 */}
        <section className="pkg-section" id="packages" aria-label="ORILUX 套餐方案">
          <div className="pkg-head">
            <span className="pkg-kicker">OUR PACKAGES · 套餐方案</span>
            <h2>价格透明，<em>一价全包。</em></h2>
            <p>参考市面影楼 {marketInsight.range} 的报价与包含内容，我们按「套系 × 动作」重新定价。</p>
          </div>

          <div className="pkg-compare">
            <div className="pkg-compare-col">
              <h3>市面常见 <small>MARKET</small></h3>
              <strong>{marketInsight.range}</strong>
              <span className="pkg-compare-sub">主流成交 {marketInsight.average}</span>
              <ul>
                {marketInsight.notes.map((note) => <li key={note}>{note}</li>)}
              </ul>
            </div>
            <div className="pkg-compare-col is-ours">
              <h3>曜境光影 <small>ORILUX</small></h3>
              <strong>{PHOTO_PRICE_BRIEF}</strong>
              <span className="pkg-compare-sub">每套 10 张照片 + 3 张精修，每件 5 套共 50 张照片 + 15 张精修，每套可选不同动作与背景</span>
              <ul>
                {marketInsight.ours.map((note) => <li key={note}>{note}</li>)}
              </ul>
            </div>
          </div>

          <div className="pkg-table">
            <div className="pkg-table-head">
              <span>套系</span>
              <span>价格</span>
              <span>包含的东西</span>
              <span aria-hidden="true" />
            </div>
            {packages.map((pkg) => {
              const added = isInCart(`pkg:${pkg.id}`)
              return (
                <div className="pkg-row" key={pkg.id}>
                  <div className="pkg-name">
                    <span className="pkg-tag">{pkg.tag}</span>
                    <b>{pkg.name}</b>
                    <small>{pkg.en}</small>
                  </div>
                  <div className="pkg-price">
                    <strong>{formatPrice(pkg.price)}</strong>
                    <small>{pkg.sets} 套 · {pkg.sets * 10} 张照片 · {pkg.retouch} 张精修 · {pkg.delivery}</small>
                  </div>
                  <ul className="pkg-includes">
                    {pkg.includes.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                  <button
                    type="button"
                    className={`pkg-add${added ? ' is-added' : ''}`}
                    aria-pressed={added}
                    onClick={() => addPackage(pkg)}
                  >
                    <span className="sel-default">{added ? '✓ 已甄选' : '+ 加入甄选'}</span>
                    {added && <span className="sel-cancel">✕ 取消甄选</span>}
                  </button>
                </div>
              )
            })}
          </div>
          <p className="pkg-note">* 加入甄选车后可与 AI 婚礼视频方案合并统一结算，一价全包无二次消费。</p>
        </section>

        <div className="styles-cta">
          <p>选好了心仪的礼服造型或套餐？</p>
          <div className="styles-cta-actions">
            <button type="button" className="btn btn-ghost" onClick={onOpenCart}>
              查看甄选车 <span aria-hidden="true">↗</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onBack}>
              返回首页 <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </section>

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          {...lbSwipeHandlers}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="关闭大图"
            onClick={() => setSelected(null)}
          >
            ×
          </button>
          <button
            type="button"
            className="lightbox-nav prev"
            aria-label="上一张"
            onClick={(event) => { event.stopPropagation(); step(-1) }}
          >
            ‹
          </button>
          <figure className="lightbox-figure" onClick={(event) => event.stopPropagation()}>
            <img
              ref={lbDragRef}
              src={catalog.image(current.id)}
              alt={current.name}
              decoding="async"
              draggable="false"
            />
            <figcaption>
              <span className="lightbox-no">
                {String(current.id).padStart(2, '0')} / {catalog.items.length}
              </span>
              <h3>{current.name}</h3>
              <p>{current.en} · {labelOf(current.category)}</p>
              <button
                type="button"
                className={`lightbox-add${isInCart(styleKey(current.id)) ? ' is-added' : ''}`}
                aria-pressed={isInCart(styleKey(current.id))}
                onClick={() => addStyle(current)}
              >
                {isInCart(styleKey(current.id))
                  ? '✓ 已甄选（点击取消）'
                  : `+ 加入甄选车 · ${PHOTO_PRICE_BRIEF}（5 套 · 50 张照片 · 15 张精修）`}
              </button>
              <span className="lightbox-swipe-cue" aria-hidden="true">
                ⇄ 左右滑动切换下一款造型
              </span>
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox-nav next"
            aria-label="下一张"
            onClick={(event) => { event.stopPropagation(); step(1) }}
          >
            ›
          </button>
          <span className="lightbox-hint">← → 或左右滑动切换 · ESC 关闭</span>
        </div>
      )}
    </div>
  )
}
