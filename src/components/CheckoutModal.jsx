import { useEffect, useMemo, useState } from 'react'
import {
  calculateCartPricing,
  formatPrice,
  PHOTO_PRICE_FULL,
} from '../data/packages.js'
import {
  ADVISOR_INFO,
  KIND_LABELS,
  buildSelectionCopyText,
  generateSelectionPoster,
} from '../utils/selectionPoster.js'
import { getFilmPosterByCartItem } from '../data/filmPricing.js'
import '../cart.css'

function createInitialOrderMeta() {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mi = String(now.getMinutes()).padStart(2, '0')
  const rand = String(Math.floor(1000 + Math.random() * 9000))
  return {
    orderNo: `ORX-${yyyy}${mm}${dd}-${rand}`,
    createdAt: `${yyyy}-${mm}-${dd} ${hh}:${mi}`,
  }
}

async function copyTextSafe(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // 回退至 textarea 复制方案
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', 'true')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

function CopyIcon() {
  return (
    <svg className="co-btn-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="9.5" height="9.5" rx="2.2" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M12 6V4.4A1.9 1.9 0 0 0 10.1 2.5H4.4A1.9 1.9 0 0 0 2.5 4.4v5.7A1.9 1.9 0 0 0 4.4 12H6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="co-btn-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="m3.8 9.4 3.3 3.3 7.1-7.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="co-btn-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M4.2 3.2h2.4l1.1 2.8-1.5 1.3a9.4 9.4 0 0 0 4.5 4.5l1.3-1.5 2.8 1.1v2.4a1.4 1.4 0 0 1-1.5 1.4A12.2 12.2 0 0 1 2.8 4.7a1.4 1.4 0 0 1 1.4-1.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg className="co-btn-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 2.8v8.4m0 0-3.2-3.2M9 11.2l3.2-3.2M3.2 14.6h11.6"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ZoomIcon() {
  return (
    <svg className="co-btn-ico" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="4.8" stroke="currentColor" strokeWidth="1.45" />
      <path d="m11.6 11.6 3.4 3.4M8 5.9v4.2M5.9 8h4.2" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  )
}

export default function CheckoutModal({ items = [], customer = {}, getCombos, onClose }) {
  const [orderMeta] = useState(createInitialOrderMeta)
  const [posterUrl, setPosterUrl] = useState('')
  const [generating, setGenerating] = useState(true)
  const [savedBanner, setSavedBanner] = useState(false)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [copiedList, setCopiedList] = useState(false)
  // previewLightbox: 'poster' | 'qr' | null
  const [previewLightbox, setPreviewLightbox] = useState(null)

  const { count, total: subtotal, photoCount, retouchCount, setCount, freePhotoQty, giftDiscount } =
    calculateCartPricing(items)

  // 从各婚纱商品项汇总「商品名 + 该商品的 5 套搭配」，供海报与文字清单展示
  const comboSections = useMemo(() => {
    if (typeof getCombos !== 'function') return []
    return items
      .filter((item) => item.kind !== 'film')
      .map((item) => ({
        name: item.name,
        combos: (getCombos(item.key) || []).filter((c) => c && (c.action || c.backdrop)),
      }))
      .filter((section) => section.combos.length > 0)
  }, [items, getCombos])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (previewLightbox) {
          setPreviewLightbox(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prev
    }
  }, [onClose, previewLightbox])

  // 实时渲染「专属定制甄选单」高清长图（含所选全部产品、规格、价格与顾问二维码）
  useEffect(() => {
    if (items.length === 0) return undefined
    let cancelled = false
    const timer = window.setTimeout(() => {
      setGenerating(true)
      generateSelectionPoster({
        items,
        orderNo: orderMeta.orderNo,
        createdAt: orderMeta.createdAt,
        customer,
        comboSections,
      })
        .then((dataUrl) => {
          if (!cancelled) {
            setPosterUrl(dataUrl)
            setGenerating(false)
          }
        })
        .catch(() => {
          if (!cancelled) setGenerating(false)
        })
    }, 140)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [items, orderMeta.orderNo, orderMeta.createdAt, customer, comboSections])

  const handleDownloadPoster = async () => {
    if (items.length === 0) return
    let url = posterUrl
    if (!url || generating) {
      setGenerating(true)
      url = await generateSelectionPoster({
        items,
        orderNo: orderMeta.orderNo,
        createdAt: orderMeta.createdAt,
        customer,
        comboSections,
      })
      setPosterUrl(url)
      setGenerating(false)
    }
    if (!url) return

    const link = document.createElement('a')
    link.href = url
    link.download = `曜境光影-专属定制甄选单-${orderMeta.orderNo}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setSavedBanner(true)
  }

  const handleCopyPhone = async () => {
    const ok = await copyTextSafe(ADVISOR_INFO.phone)
    if (ok) {
      setCopiedPhone(true)
      window.setTimeout(() => setCopiedPhone(false), 2600)
    }
  }

  const handleCopyList = async () => {
    const text = buildSelectionCopyText({
      items,
      orderNo: orderMeta.orderNo,
      customer,
      comboSections,
    })
    const ok = await copyTextSafe(text)
    if (ok) {
      setCopiedList(true)
      window.setTimeout(() => setCopiedList(false), 2600)
    }
  }

  return (
    <div
      className="checkout-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="ORILUX 专属定制甄选单与婚纱顾问对接"
      onClick={onClose}
    >
      <div className="checkout-modal" onClick={(event) => event.stopPropagation()}>
        <header className="checkout-head">
          <div>
            <span className="checkout-kicker">ORILUX HAUTE COUTURE · BESPOKE CONCIERGE</span>
            <h2>专属定制甄选单 · 联系婚纱顾问</h2>
          </div>

          <button
            type="button"
            className="cart-close"
            aria-label="关闭弹窗"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="checkout-grid is-concierge-mode">
          {/* 左栏：已选产品核对（动作/背景搭配在购物车各商品卡内配置） */}
          <section className="checkout-col checkout-summary-col" aria-label="已选产品清单">
            <div className="checkout-block">
              <div className="checkout-block-head">
                <h3>已选定制产品清单</h3>
                <span>共 {count} 件 · 编号 {orderMeta.orderNo}</span>
              </div>

              <div className="checkout-items">
                {items.map((item) => {
                  const thumbSrc = item.image || getFilmPosterByCartItem(item)
                  return (
                  <div className="checkout-item" key={item.key}>
                    <div className={`checkout-item-thumb${thumbSrc ? '' : ' is-icon'}${item.kind === 'film' ? ' is-film' : ''}`}>
                      {thumbSrc ? (
                        <>
                          <img src={thumbSrc} alt={item.name} />
                          {item.kind === 'film' && (
                            <span className="cart-thumb-play is-sm" aria-hidden="true">▶</span>
                          )}
                        </>
                      ) : (
                        <span>{item.kind === 'film' ? '▶' : '✦'}</span>
                      )}
                    </div>
                    <div className="checkout-item-info">
                      <span className="checkout-kind-pill">
                        {KIND_LABELS[item.kind] || '高定甄选'}
                      </span>
                      <b>{item.name}</b>
                      <small>{item.subtitle}</small>
                    </div>
                    <div className="checkout-item-price">
                      <strong>{formatPrice(item.price * (item.qty || 1))}</strong>
                      <small>× {item.qty || 1}</small>
                    </div>
                  </div>
                  )
                })}
              </div>

              <div className="checkout-inline-total">
                <div>
                  <strong>甄选参考总计</strong>
                  <small>
                    {PHOTO_PRICE_FULL}
                    {freePhotoQty > 0
                      ? ` · 电影赠品已免 ${freePhotoQty} 套婚纱照${giftDiscount > 0 ? `（立减 ${formatPrice(giftDiscount)}）` : ''}`
                      : ''}
                    {' '}· 共 {setCount} 套 {photoCount} 张照片 · {retouchCount} 张精修
                  </small>
                </div>
                <div className="bill-total-amount">
                  <span>¥</span>
                  <strong>{subtotal.toLocaleString('zh-CN')}</strong>
                </div>
              </div>
            </div>

          </section>

          {/* 右栏：一键保存甄选单图片 + 婚纱顾问「曜境科技 小田」微信二维码与 16663091688 对接台 */}
          <section className="checkout-col checkout-pay-col" aria-label="保存甄选单并联系婚纱顾问">
            <div className="checkout-block concierge-action-card">
              <div className="concierge-notice">
                <span className="concierge-notice-badge">一对一专属定制流程</span>
                <h4>保存甄选单图片 → 发送给婚纱顾问确认制作</h4>
                <p>
                  线上暂不开通自助直接付款。请先点击下方保存<strong>专属甄选单图片</strong>，扫码或搜索手机号添加顾问微信发送此图，为您一对一安排排期与专属定制。
                </p>
              </div>

              <div className="concierge-steps-row">
                <div className="concierge-mini-step">
                  <span>01</span>
                  <div>
                    <b>保存甄选图片</b>
                    <small>记录已选产品与套餐</small>
                  </div>
                </div>
                <div className="concierge-mini-step">
                  <span>02</span>
                  <div>
                    <b>添加顾问微信</b>
                    <small>扫码或搜 {ADVISOR_INFO.phone}</small>
                  </div>
                </div>
                <div className="concierge-mini-step">
                  <span>03</span>
                  <div>
                    <b>发送图片定制</b>
                    <small>1 对 1 对接排期与付款</small>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary checkout-submit-btn is-save-poster-btn"
                disabled={items.length === 0 || generating}
                onClick={handleDownloadPoster}
              >
                {generating ? (
                  <span>✦ 正在生成高清甄选单图片...</span>
                ) : (
                  <>
                    <DownloadIcon />
                    <span>
                      一键保存专属甄选单图片（{setCount} 套 / {photoCount} 张照片 / {retouchCount} 张精修 · {formatPrice(subtotal)}）
                    </span>
                  </>
                )}
              </button>

              <div className="concierge-sub-actions">
                <button
                  type="button"
                  className="btn btn-ghost concierge-aux-btn"
                  disabled={!posterUrl}
                  onClick={() => setPreviewLightbox('poster')}
                >
                  <ZoomIcon />
                  <span>放大图片长按保存</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-ghost concierge-aux-btn${copiedList ? ' is-copied' : ''}`}
                  onClick={handleCopyList}
                >
                  {copiedList ? <CheckIcon /> : <CopyIcon />}
                  <span>{copiedList ? '已复制文字清单' : '复制文字版清单'}</span>
                </button>
              </div>

              {savedBanner && (
                <div className="poster-saved-banner" role="status">
                  <strong>✓ 专属甄选单图片已保存下载！</strong>
                  <span>
                    请使用微信扫描下方二维码，或搜索微信号 / 手机号{' '}
                    <b>{ADVISOR_INFO.phone}</b> 添加顾问「{ADVISOR_INFO.name}」，将图片发给顾问即可开始定制。
                  </span>
                </div>
              )}
            </div>

            {/* 婚纱顾问名片卡：真实微信二维码 + 16663091688 */}
            <div className="checkout-block advisor-contact-card">
              <div className="advisor-card-head">
                <div className="advisor-avatar" aria-hidden="true">
                  <span>ORILUX</span>
                </div>
                <div className="advisor-title-group">
                  <div className="advisor-name-row">
                    <h3>{ADVISOR_INFO.name}</h3>
                    <span className="advisor-verified-pill">官方婚纱顾问</span>
                  </div>
                  <p>接收您的甄选单图片 · 一对一解答套餐细节、参考照上传与档期锁定</p>
                </div>
              </div>

              <div className="advisor-connect-grid">
                <div className="advisor-qr-panel">
                  <button
                    type="button"
                    className="advisor-qr-frame"
                    onClick={() => setPreviewLightbox('qr')}
                    aria-label="点击放大婚纱顾问微信二维码"
                  >
                    <img
                      src={ADVISOR_INFO.qrSrc}
                      alt={`${ADVISOR_INFO.name} 微信二维码`}
                    />
                  </button>
                  <span className="advisor-qr-caption">微信扫一扫 · 添加顾问好友</span>
                  <button
                    type="button"
                    className="advisor-qr-enlarge"
                    onClick={() => setPreviewLightbox('qr')}
                  >
                    点击放大二维码名片 ↗
                  </button>
                </div>

                <div className="advisor-phone-panel">
                  <div className="advisor-phone-head">
                    <span className="advisor-phone-label">顾问手机号 · 微信同号</span>
                  </div>
                  <strong className="advisor-phone-number">{ADVISOR_INFO.phoneFormatted}</strong>
                  <p className="advisor-phone-hint">
                    微信「添加朋友」粘贴搜索 <b>{ADVISOR_INFO.phone}</b> 即可添加顾问小田，或直接致电沟通。
                  </p>

                  <div className="advisor-phone-actions">
                    <button
                      type="button"
                      className={`advisor-action-btn is-gold${copiedPhone ? ' is-copied' : ''}`}
                      onClick={handleCopyPhone}
                    >
                      {copiedPhone ? <CheckIcon /> : <CopyIcon />}
                      <span>{copiedPhone ? '已复制号码' : '复制微信号'}</span>
                    </button>
                    <a
                      href={`tel:${ADVISOR_INFO.phone}`}
                      className="advisor-action-btn is-outline"
                    >
                      <PhoneIcon />
                      <span>电话咨询</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="pay-guarantees is-advisor-guarantees">
                <span>✦ 官方顾问 1 对 1 专属跟进</span>
                <span>✦ 一价全包绝无隐形二次消费</span>
                <span>✦ 成片高清无水印全交付</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 高清大图 / 顾问完整微信名片放大预览层（方便手机微信长按保存或识别二维码） */}
      {previewLightbox && (
        <div
          className="poster-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={previewLightbox === 'poster' ? '专属定制甄选单高清大图' : '婚纱顾问微信二维码名片'}
          onClick={(e) => {
            e.stopPropagation()
            setPreviewLightbox(null)
          }}
        >
          <div className="poster-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="poster-lightbox-bar">
              <span>
                {previewLightbox === 'poster'
                  ? '✦ 手机端请长按下方图片「保存到相册」或「发送给朋友」'
                  : `✦ 微信扫一扫或手机长按识别二维码，添加「${ADVISOR_INFO.name}」`}
              </span>
              <button
                type="button"
                className="cart-close"
                onClick={() => setPreviewLightbox(null)}
                aria-label="关闭大图预览"
              >
                ×
              </button>
            </div>

            <div className="poster-lightbox-scroll">
              <img
                src={previewLightbox === 'poster' ? posterUrl : ADVISOR_INFO.cardSrc}
                alt={
                  previewLightbox === 'poster'
                    ? '曜境光影专属定制甄选单大图'
                    : `${ADVISOR_INFO.name} 微信名片`
                }
              />
            </div>

            <div className="poster-lightbox-foot">
              {previewLightbox === 'poster' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleDownloadPoster}
                >
                  <DownloadIcon />
                  <span>下载高清甄选单图片 (.PNG)</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleCopyPhone}
                >
                  {copiedPhone ? <CheckIcon /> : <CopyIcon />}
                  <span>
                    {copiedPhone
                      ? `已复制号码 ${ADVISOR_INFO.phone}`
                      : `复制微信号 ${ADVISOR_INFO.phone}`}
                  </span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPreviewLightbox(null)}
              >
                返回结算页
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
