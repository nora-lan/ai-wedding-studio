import { useEffect } from 'react'
import {
  calculateCartPricing,
  formatPrice,
  PHOTO_PRICE_FULL,
  FILM_PRICE_BRIEF,
} from '../data/packages.js'
import { useSwipeGesture } from '../hooks/useSwipeGesture.js'
import { getFilmPosterByCartItem } from '../data/filmPricing.js'
import '../cart.css'

const KIND_LABELS = {
  set: '作品套系',
  style: '高定礼服',
  package: '全包套餐',
  film: '婚礼电影',
}

export default function CartDrawer({
  items,
  onClose,
  onSetQty,
  onRemove,
  onClear,
  onGoStyles,
  onProceedCheckout,
}) {
  const {
    count,
    setCount,
    total,
    photoCount,
    retouchCount,
    photoSetQty,
    photoSetPrice,
    freePhotoQty,
    remainingGiftQty,
  } = calculateCartPricing(items)

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [onClose])

  const { dragRef: drawerDragRef, swipeHandlers } = useSwipeGesture({
    onSwipeRight: onClose,
    threshold: 56,
    damping: 0.45,
    minOffset: 0,
    maxOffset: 160,
  })

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        ref={drawerDragRef}
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="我的甄选购物车"
        onClick={(event) => event.stopPropagation()}
        {...swipeHandlers}
      >
        <header className="cart-head">
          <div>
            <span className="cart-kicker">ORILUX ATELIER · MY SELECTION</span>
            <h3>
              我的甄选车 <small>({count} 件)</small>
            </h3>
          </div>
          <button type="button" className="cart-close" aria-label="关闭购物车" onClick={onClose}>
            ×
          </button>
        </header>

        {items.length > 0 && (
          <div className="cart-privilege is-unlocked">
            <div className="cart-privilege-row">
              <span>
                ✦ {photoSetQty} 件婚纱照实付 {formatPrice(photoSetPrice)}
                {freePhotoQty > 0 ? `（电影已免 ${freePhotoQty} 套）` : ''}
                {remainingGiftQty > 0 ? `（还可免费选 ${remainingGiftQty} 套）` : ''}
                {setCount > 0 ? ` · 含 ${setCount} 套造型 · ${photoCount} 张照片 · ${retouchCount} 张精修` : ''}
              </span>
              <strong>尊享保障</strong>
            </div>
            <div className="cart-privilege-track" aria-hidden="true">
              <div className="cart-privilege-fill" style={{ width: '100%' }} />
            </div>
          </div>
        )}

        <div className="cart-list">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-crest" aria-hidden="true">✦</div>
              <p>您的甄选清单尚无作品</p>
              <small>
                挑选心仪的 AI 婚纱套系、高定礼服或婚礼电影
                <br />
                {PHOTO_PRICE_FULL} · {FILM_PRICE_BRIEF}
              </small>
              <button type="button" className="btn btn-ghost" onClick={onGoStyles}>
                前往挑选礼服与套餐 ↗
              </button>
            </div>
          ) : (
            items.map((item) => {
              const thumbSrc = item.image || getFilmPosterByCartItem(item)
              return (
              <div className="cart-item" key={item.key}>
                <div className={`cart-thumb${thumbSrc ? '' : ' is-package'}${item.kind === 'film' ? ' is-film' : ''}`}>
                  {thumbSrc ? (
                    <>
                      <img src={thumbSrc} alt={item.name} />
                      {item.kind === 'film' && (
                        <span className="cart-thumb-play" aria-hidden="true">▶</span>
                      )}
                    </>
                  ) : (
                    <span aria-hidden="true">{item.kind === 'film' ? '▶' : '✦'}</span>
                  )}
                </div>
                <div className="cart-item-main">
                  <div className="cart-item-head">
                    <span className="cart-kind-tag">{KIND_LABELS[item.kind] || '高定甄选'}</span>
                  </div>
                  <b>{item.name}</b>
                  <small>{item.subtitle}</small>
                  <div className="cart-item-bottom">
                    <span className="cart-item-price">{formatPrice(item.price)}</span>
                    <div className="cart-qty">
                      <button
                        type="button"
                        aria-label={`减少 ${item.name}`}
                        onClick={() => onSetQty(item.key, item.qty - 1)}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        aria-label={`增加 ${item.name}`}
                        onClick={() => onSetQty(item.key, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="cart-remove"
                  aria-label={`移除 ${item.name}`}
                  onClick={() => onRemove(item.key)}
                >
                  ×
                </button>
              </div>
              )
            })
          )}
        </div>

        <footer className="cart-foot">
          <div className="cart-total">
            <span>
              甄选合计{' '}
              <small>
                共 {count} 件
                {setCount > 0 ? ` · ${setCount} 套 / ${photoCount} 张照片 / ${retouchCount} 张精修` : ''}
              </small>
            </span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <p className="cart-note">✦ {PHOTO_PRICE_FULL}</p>
          <button
            type="button"
            className="btn btn-primary cart-checkout"
            disabled={items.length === 0}
            onClick={() => onProceedCheckout?.()}
          >
            生成专属甄选单 · 联系顾问定制 ↗
          </button>
          <div className="cart-foot-actions">
            <button type="button" onClick={onClear} disabled={items.length === 0}>
              清空甄选清单
            </button>
            <button type="button" onClick={onGoStyles}>
              继续挑选款式 →
            </button>
          </div>
        </footer>
      </aside>
    </div>
  )
}
