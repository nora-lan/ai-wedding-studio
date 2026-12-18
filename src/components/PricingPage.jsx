import { FILM_WORKS, getFilmGiftLabel, getFilmGiftSummary } from '../data/filmPricing.js'
import { formatPrice, packages } from '../data/packages.js'
import '../pricing-page.css'

export default function PricingPage({
  onBack,
  onOpenFilms,
  onOpenGallery,
  onToggleCart,
  cart = [],
}) {
  const isInCart = (key) => cart.some((entry) => entry.key === key)

  const handleTogglePackage = (pkg) => {
    onToggleCart?.({
      key: `pkg:${pkg.id}`,
      kind: 'package',
      name: pkg.name,
      subtitle: `${pkg.sets} 套造型 · ${pkg.sets * 10} 张照片 · ${pkg.retouch} 张精修 · ${pkg.delivery}`,
      price: pkg.price,
    })
  }

  // 固定价电影直接加入/移出甄选车，与婚礼电影页使用相同的 key 结构
  const handleToggleFilm = (work) => {
    onToggleCart?.({
      key: `film:${work.id}:fixed`,
      kind: 'film',
      name: `${work.title}（一价全包）`,
      subtitle: `固定价 · ${getFilmGiftSummary(work)} · 含免费修改 · 16:9＋9:16双版`,
      image: work.poster,
      price: work.fixedPrice,
      giftPhotoSets: work.giftPhotoSets || 0,
    })
  }

  return (
    <section className="pricing-page" aria-label="ORILUX 透明价格介绍">
      <div className="pricing-shell">
        <div className="pricing-topbar">
          <button type="button" className="films-back" onClick={onBack}>
            <span aria-hidden="true">←</span> 返回首页
          </button>
        </div>

        {/* 模块一：AI 婚礼电影按作品固定价报价（悬浮标题可预览视频样片） */}
        <section className="pricing-block" aria-label="AI 婚礼电影报价">
          <div className="pricing-block-head">
            <div>
              <span className="pricing-kicker">01 · AI WEDDING CINEMA</span>
              <h2>AI 婚礼电影 · 一价全包</h2>
            </div>
            <button type="button" className="pricing-link-btn" onClick={onOpenFilms}>
              观看 6 支婚礼电影样片 ↗
            </button>
          </div>

          <div className="pricing-film-columns">
            {FILM_WORKS.map((work) => (
              <div
                key={work.id}
                className={`pricing-film-card${work.featured ? ' is-custom' : ''}${work.isGift ? ' is-gift' : ''}`}
              >
                <div className="pricing-film-top">
                  <div className="pricing-film-media">
                    <video
                      src={work.video}
                      poster={work.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    />
                    <span className="pricing-film-duration">▶ {work.sampleDuration}</span>
                  </div>

                  <div className="pricing-film-info">
                    <div className="pricing-film-info-head">
                      <div className="pricing-film-title-wrap">
                        <h3>{work.title}</h3>
                        <span className="pricing-film-badge">{work.badge}</span>
                        <p className="pricing-film-summary">
                          {work.isGift
                            ? `${work.subtitle} · ${work.giftNote}，随任意婚礼电影套餐免费获赠。`
                            : `${work.subtitle} · ${work.scene}，固定标价一价全包。`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pricing-film-gift">
                  <div className="pricing-film-gift-line">
                    <strong className="pricing-film-range">
                      {work.isGift ? '赠品' : formatPrice(work.fixedPrice)}
                    </strong>
                    {work.isGift ? (
                      <span className="pricing-film-gift-tag">随套餐免费赠送</span>
                    ) : (
                      getFilmGiftLabel(work) && (
                        <span className="pricing-film-gift-tag is-highlight">
                          ✦ {getFilmGiftLabel(work)}
                        </span>
                      )
                    )}
                    <small>
                      {work.isGift
                        ? '不单独售卖，选定任意婚礼电影套餐即免费获赠此风格成片'
                        : '含免费修改 · 16:9＋9:16 双版 · 零隐形消费'}
                    </small>
                  </div>
                  {!work.isGift && onToggleCart && (
                    <button
                      type="button"
                      className={`pricing-film-add-btn${isInCart(`film:${work.id}:fixed`) ? ' is-added' : ''}`}
                      aria-pressed={isInCart(`film:${work.id}:fixed`)}
                      onClick={() => handleToggleFilm(work)}
                    >
                      {isInCart(`film:${work.id}:fixed`) ? '✓ 已甄选' : '+ 加入甄选'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 模块二：AI 婚纱照套餐 */}
        <section className="pricing-block" aria-label="AI 婚纱照套餐报价">
          <div className="pricing-block-head">
            <div>
              <span className="pricing-kicker">02 · AI WEDDING PORTRAITS</span>
              <h2>AI 婚纱照 · 套餐报价</h2>
            </div>
            <div className="pricing-highlight-pill">
              ✦ 1-5 件 ¥299（每套 10 张照片 + 3 张精修，每件 5 套共 50 张照片 + 15 张精修）· 每满 5 件加 ¥299 · 男女礼服配对算 1 件
            </div>
          </div>

          <div className="pricing-photo-grid">
            {packages.map((pkg) => {
              const key = `pkg:${pkg.id}`
              const added = isInCart(key)
              const isFeatured = pkg.id === 'duo'
              return (
                <article
                  key={pkg.id}
                  className={`pricing-card${isFeatured ? ' is-featured' : ''}`}
                >
                  <div className="pricing-card-top">
                    <span className="pricing-tag">{pkg.tag}</span>
                    <small>{pkg.en}</small>
                  </div>
                  <h3>{pkg.name}</h3>
                  <div className="pricing-amount">
                    <strong>{formatPrice(pkg.price)}</strong>
                    <span>
                      {pkg.sets} 套造型 · {pkg.sets * 10} 张照片 · {pkg.retouch} 张精修 · {pkg.delivery}
                    </span>
                  </div>
                  <ul className="pricing-list">
                    {pkg.includes.map((line) => (
                      <li key={line}>
                        <i aria-hidden="true">✦</i>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  {onToggleCart && (
                    <button
                      type="button"
                      className={`pricing-add-btn${added ? ' is-added' : ''}${isFeatured ? ' is-primary' : ''}`}
                      aria-pressed={added}
                      onClick={() => handleTogglePackage(pkg)}
                    >
                      {added ? '✓ 已加入甄选车' : '+ 加入甄选车'}
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        <footer className="pricing-foot-cta">
          <p>所有套系均含高清无水印电子底片与精修交付，支持横版 16:9 ＋ 竖版 9:16 双版本。</p>
          <div className="pricing-foot-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenGallery}>
              浏览作品集与礼服款式 ↗
            </button>
            <button type="button" className="btn btn-ghost" onClick={onOpenFilms}>
              查看 AI 婚礼电影 ↗
            </button>
          </div>
        </footer>
      </div>
    </section>
  )
}
