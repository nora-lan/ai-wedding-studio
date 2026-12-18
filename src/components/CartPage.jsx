import { useState } from 'react'
import {
  calculateCartPricing,
  formatPrice,
  PHOTO_PRICE_BRIEF,
  PHOTO_PRICE_FULL,
  FILM_PRICE_BRIEF,
} from '../data/packages.js'
import { ACTION_SHOTS, BACKDROP_SHOTS, COMBO_SLOTS } from '../data/journalData.js'
import { getFilmPosterByCartItem } from '../data/filmPricing.js'
import ComboSelect from './ComboSelect.jsx'
import '../cart.css'

// 下拉选项：带上 src 作为悬浮预览图、sub 作为副标题
const ACTION_OPTIONS = ACTION_SHOTS.map((shot) => ({
  value: shot.label,
  label: shot.label,
  sub: shot.set,
  preview: shot.src,
}))
const BACKDROP_OPTIONS = BACKDROP_SHOTS.map((shot) => ({
  value: shot.label,
  label: shot.label,
  sub: shot.en,
  preview: shot.src,
}))

const KIND_LABELS = {
  set: '作品套系',
  style: '高定礼服',
  package: '全包套餐',
  film: '婚礼电影',
}

const getStyleGender = (item) => {
  if (!item || item.isCouple) return null
  if (item.key?.startsWith('style:women:')) return 'women'
  if (item.key?.startsWith('style:men:')) return 'men'
  return null
}

export default function CartPage({
  items,
  onBack,
  onSetQty,
  onRemove,
  onClear,
  onPairItems,
  onAutoPair,
  onUnpairItem,
  onGoGallery,
  onGoStyles,
  onProceedCheckout,
  getCombos,
  onUpdateCombo,
  onResetCombos,
}) {
  const [pairingKey, setPairingKey] = useState(null)
  // 记录哪些商品的搭配区被展开（默认收起，避免卡片杂乱）
  const [openCombos, setOpenCombos] = useState({})
  const toggleCombos = (key) => setOpenCombos((prev) => ({ ...prev, [key]: !prev[key] }))

  const {
    count,
    setCount,
    total,
    photoCount,
    retouchCount,
    photoSetQty,
    photoSetPrice,
    giftSetCount,
    freePhotoQty,
    remainingGiftQty,
    billablePhotoSetQty,
    giftAllocByKey,
    giftDiscount,
    bundleDiscount,
  } = calculateCartPricing(items)

  const pairingSource = items.find((it) => it.key === pairingKey) || null
  const pairingGender = getStyleGender(pairingSource)

  const womenQty = items.reduce(
    (sum, it) => (getStyleGender(it) === 'women' ? sum + (it.qty || 1) : sum),
    0,
  )
  const menQty = items.reduce(
    (sum, it) => (getStyleGender(it) === 'men' ? sum + (it.qty || 1) : sum),
    0,
  )
  const canPairCount = Math.min(womenQty, menQty)

  return (
    <section className="cart-page" aria-label="我的甄选车">
      <div className="cart-page-shell">
        <div className="cart-page-topbar">
          <button type="button" className="films-back" onClick={onBack}>
            <span aria-hidden="true">←</span> 返回首页
          </button>
          <span className="cart-page-meta">{PHOTO_PRICE_FULL}</span>
        </div>

        <header className="cart-page-hero">
          <span className="cart-kicker">ORILUX ATELIER · MY SELECTION</span>
          <h1>
            我的甄选车 <small>({count} 件)</small>
          </h1>
        </header>

        {items.length === 0 ? (
          <div className="cart-page-empty">
            <div className="cart-empty-crest" aria-hidden="true">✦</div>
            <p>您的甄选清单尚无作品</p>
            <small>
              挑选心仪的 AI 婚纱套系、高定礼服或婚礼电影
              <br />
              {PHOTO_PRICE_FULL} · {FILM_PRICE_BRIEF}
            </small>
            <div className="cart-page-empty-actions">
              <button type="button" className="btn btn-primary" onClick={onGoGallery}>
                浏览高定作品集 ↗
              </button>
              <button type="button" className="btn btn-ghost" onClick={onGoStyles}>
                挑选婚纱礼服 ↗
              </button>
            </div>
          </div>
        ) : (
          <div className="cart-page-grid">
            <div className="cart-page-main">
              {canPairCount > 0 && (
                <div className="cart-pair-banner">
                  <div className="cart-pair-banner-copy">
                    <strong>✦ 检测到 {canPairCount} 组可配对的男女礼服</strong>
                    <span>将 1 件女士婚纱 + 1 件男士礼服连接为双人造型，合并只算 1 件（含 5 套 / 50 张照片 / 15 张精修）</span>
                  </div>
                  <button
                    type="button"
                    className="cart-pair-auto-btn"
                    onClick={() => {
                      setPairingKey(null)
                      onAutoPair?.()
                    }}
                  >
                    一键配对合并 ↗
                  </button>
                </div>
              )}

              <div className="cart-page-list">
                {items.map((item) => {
                  const gender = getStyleGender(item)
                  const isSource = Boolean(pairingSource && pairingSource.key === item.key)
                  const isTarget = Boolean(
                    pairingSource &&
                      gender &&
                      pairingGender &&
                      gender !== pairingGender,
                  )
                  const hasOpposite =
                    (gender === 'women' && menQty > 0) || (gender === 'men' && womenQty > 0)
                  // 婚礼电影不涉及婚纱造型搭配，其余商品项各配一组（5 套）
                  const showCombos = item.kind !== 'film'
                  const combos = showCombos ? getCombos?.(item.key) || [] : []
                  const comboOpen = Boolean(openCombos[item.key])
                  const freeQty = giftAllocByKey[item.key] || 0
                  const isFullyFree = freeQty > 0 && freeQty >= (item.qty || 1)
                  const thumbSrc = item.image || getFilmPosterByCartItem(item)

                  return (
                    <div
                      className={`cart-item${isSource ? ' is-pairing-source' : ''}${isTarget ? ' is-pairing-target' : ''}`}
                      key={item.key}
                    >
                      {item.isCouple && item.secondaryImage ? (
                        <div className="cart-thumb-couple" aria-label="双人造型组合预览">
                          <img src={item.image} alt="" />
                          {onUnpairItem ? (
                            <button
                              type="button"
                              className="cart-thumb-link is-clickable"
                              title="拆分为单件"
                              aria-label={`将「${item.name}」拆分为单件`}
                              onClick={() => onUnpairItem(item.key)}
                            >
                              ×
                            </button>
                          ) : (
                            <span className="cart-thumb-link" aria-hidden="true">×</span>
                          )}
                          <img src={item.secondaryImage} alt="" />
                        </div>
                      ) : (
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
                      )}

                      <div className="cart-item-main">
                        <div className="cart-item-head">
                          <span className={`cart-kind-tag${item.isCouple ? ' is-couple' : ''}`}>
                            {item.isCouple ? '双人造型 · 算 1 套' : KIND_LABELS[item.kind] || '高定甄选'}
                          </span>

                          {freeQty > 0 && (
                            <span className="cart-gift-badge">
                              ✦ {isFullyFree ? '电影赠品减免 · ¥0' : `电影赠品减免 ${freeQty} 件`}
                            </span>
                          )}

                          {item.isCouple && onUnpairItem && (
                            <button
                              type="button"
                              className="cart-pair-btn is-subtle"
                              onClick={() => onUnpairItem(item.key)}
                            >
                              拆分为单件
                            </button>
                          )}

                          {!item.isCouple && isSource && (
                            <button
                              type="button"
                              className="cart-pair-btn is-active"
                              onClick={() => setPairingKey(null)}
                            >
                              正在配对 · 取消
                            </button>
                          )}

                          {!item.isCouple && isTarget && (
                            <button
                              type="button"
                              className="cart-pair-btn is-confirm"
                              onClick={() => {
                                onPairItems?.(pairingSource.key, item.key)
                                setPairingKey(null)
                              }}
                            >
                              ✦ 与「{pairingSource.name}」合并为 1 套
                            </button>
                          )}

                          {!item.isCouple && !pairingSource && hasOpposite && (
                            <button
                              type="button"
                              className="cart-pair-btn"
                              onClick={() => setPairingKey(item.key)}
                            >
                              配对双人造型
                            </button>
                          )}
                        </div>

                        <b>{item.name}</b>
                        <small>
                          {item.isCouple ? '双人造型 · 5 套 / 50 张照片 / 15 张精修' : item.subtitle}
                        </small>
                        <div className="cart-item-bottom">
                          <span className="cart-item-price">
                            {isFullyFree ? (
                              <>
                                ¥0
                                <s className="cart-item-price-origin">{formatPrice(item.price)}</s>
                              </>
                            ) : (
                              <>
                                {formatPrice(item.price)}
                                {freeQty > 0 && (
                                  <em className="cart-item-price-gift">已免 {freeQty} 件</em>
                                )}
                              </>
                            )}
                          </span>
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

                        {showCombos && (
                          <div className="cart-item-combos">
                            <button
                              type="button"
                              className="cart-combos-toggle"
                              onClick={() => toggleCombos(item.key)}
                              aria-expanded={comboOpen}
                            >
                              <span>
                                ✦ 这组含 {COMBO_SLOTS} 套造型 · 配置每套的动作与背景
                              </span>
                              <span className="cart-combos-caret">{comboOpen ? '收起 ∧' : '展开 ∨'}</span>
                            </button>

                            {comboOpen && (
                              <div className="combo-picker-list is-cart-inline">
                                {combos.map((combo, index) => (
                                  <div className="combo-row" key={index}>
                                    <span className="combo-row-index">{String(index + 1).padStart(2, '0')}</span>
                                    <label className="combo-field">
                                      <span>动作</span>
                                      <ComboSelect
                                        value={combo.action}
                                        options={ACTION_OPTIONS}
                                        onChange={(val) =>
                                          onUpdateCombo?.(item.key, index, 'action', val)
                                        }
                                        ariaLabel={`${item.name} 第 ${index + 1} 套动作`}
                                      />
                                    </label>
                                    <span className="combo-plus">+</span>
                                    <label className="combo-field">
                                      <span>背景</span>
                                      <ComboSelect
                                        value={combo.backdrop}
                                        options={BACKDROP_OPTIONS}
                                        onChange={(val) =>
                                          onUpdateCombo?.(item.key, index, 'backdrop', val)
                                        }
                                        ariaLabel={`${item.name} 第 ${index + 1} 套背景`}
                                      />
                                    </label>
                                  </div>
                                ))}
                                <div className="combo-picker-foot">
                                  <span>✦ 每套可选不同动作与背景</span>
                                  <button
                                    type="button"
                                    className="combo-reset-btn"
                                    onClick={() => onResetCombos?.(item.key)}
                                  >
                                    恢复默认
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        aria-label={`移除 ${item.name}`}
                        onClick={() => {
                          if (pairingKey === item.key) setPairingKey(null)
                          onRemove(item.key)
                        }}
                      >
                        ×
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            <aside className="cart-page-summary" aria-label="甄选结算摘要">
              <div className="cart-summary-card">
                <span className="cart-kicker">ORDER SUMMARY · 费用明细</span>
                <h2>甄选结算摘要</h2>

                <div className="cart-summary-rows">
                  <div className="cart-summary-row">
                    <span>已选作品</span>
                    <b>
                      共 {count} 件
                      {setCount > 0
                        ? `（${setCount} 套造型 · ${photoCount} 张照片 · ${retouchCount} 张精修）`
                        : ''}
                    </b>
                  </div>
                  {photoSetQty > 0 && (
                    <div className="cart-summary-row">
                      <span>
                        婚纱照打包（{photoSetQty} 件
                        {freePhotoQty > 0 ? ` · 免 ${freePhotoQty} 套 · 实付 ${billablePhotoSetQty} 件` : ''}）
                      </span>
                      <b>{formatPrice(photoSetPrice)}</b>
                    </div>
                  )}
                  {giftSetCount > 0 && (
                    <div className="cart-summary-row is-gift">
                      <span>
                        电影赠品减免（可免 {giftSetCount} 套
                        {freePhotoQty > 0 ? ` · 已免 ${freePhotoQty} 套` : ''}）
                      </span>
                      <b>
                        {giftDiscount > 0
                          ? `−${formatPrice(giftDiscount)}`
                          : freePhotoQty > 0
                            ? `已免 ${freePhotoQty} 套`
                            : `可免 ${giftSetCount} 套`}
                      </b>
                    </div>
                  )}
                  {remainingGiftQty > 0 && (
                    <div className="cart-summary-gift-tip">
                      ✦ 当前婚礼电影可减免 {giftSetCount} 套婚纱照，还可免费再选 {remainingGiftQty} 套
                    </div>
                  )}
                  {bundleDiscount > 0 && (
                    <div className="cart-summary-row is-discount">
                      <span>打包立减</span>
                      <b>−{formatPrice(bundleDiscount)}</b>
                    </div>
                  )}
                </div>

                <div className="cart-total cart-summary-total">
                  <span>甄选合计</span>
                  <strong>{formatPrice(total)}</strong>
                </div>

                <button
                  type="button"
                  className="btn btn-primary cart-checkout"
                  onClick={() => onProceedCheckout?.()}
                >
                  生成专属甄选单 · 联系顾问定制 ↗
                </button>

                <div className="cart-foot-actions">
                  <button type="button" onClick={onClear}>
                    清空甄选清单
                  </button>
                  <button type="button" onClick={onGoStyles}>
                    继续挑选款式 →
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}
