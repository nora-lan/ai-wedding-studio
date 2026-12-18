import { useEffect, useRef, useState } from 'react'

const links = [
  { label: '首页', en: 'HOME', href: '#home', page: 'home', section: 'home' },
  { label: 'AI 婚礼视频', en: 'FILMS', href: '#/films', page: 'films', highlight: true },
  { label: '婚纱照', en: 'WEDDING PHOTOS', href: '#/gallery', page: 'gallery', highlight: true },
  { label: '价格介绍', en: 'PRICING', href: '#/pricing', page: 'pricing', highlight: true },
]

export default function NavBar({
  currentPage = 'home',
  onNavigate,
  cartCount = 0,
  onOpenCart,
}) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [cartBump, setCartBump] = useState(false)
  const prevCountRef = useRef(cartCount)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0
      setScrolled(y > 28)
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 40 ? Math.min(1, Math.max(0, y / docHeight)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [currentPage])

  useEffect(() => {
    if (cartCount > prevCountRef.current) {
      setCartBump(true)
      const timer = window.setTimeout(() => setCartBump(false), 520)
      prevCountRef.current = cartCount
      return () => window.clearTimeout(timer)
    }
    prevCountRef.current = cartCount
    return undefined
  }, [cartCount])

  const handleLinkClick = (event, link) => {
    setOpen(false)
    if (!onNavigate) return
    event.preventDefault()
    try {
      onNavigate(link.page, link.section)
    } catch {
      try {
        window.location.hash = link.href
      } catch {
        // 受限环境下不做处理
      }
    }
  }

  const isLinkActive = (link) =>
    (link.page === 'gallery' &&
      (currentPage === 'gallery' || currentPage === 'styles' || currentPage === 'journal')) ||
    (link.page === 'films' && link.highlight && currentPage === 'films') ||
    (link.page === 'pricing' && currentPage === 'pricing') ||
    (link.section === 'home' && currentPage === 'home')

  return (
    <header
      className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-menu-open' : ''}`}
    >
      <div className="nav-shell">
        <nav className="nav" aria-label="主导航">
          <div className="nav-group nav-left">
            {links.slice(0, 2).map((link) => {
              const active = isLinkActive(link)
              return (
                <a
                  key={link.en}
                  href={link.href}
                  className={`nav-link${active ? ' is-active' : ''}`}
                  onClick={(event) => handleLinkClick(event, link)}
                >
                  <span className="nav-link-cn">{link.label}</span>
                  <small className="nav-link-en">{link.en}</small>
                </a>
              )
            })}
          </div>

          <a
            className="brand"
            href="#home"
            aria-label="曜境光影 ORILUX 首页"
            onClick={(event) => handleLinkClick(event, links[0])}
          >
            <img src="/images/orilux-logo.png" alt="曜境光影 ORILUX" />
          </a>

          <div className="nav-group nav-right">
            {links.slice(2).map((link) => {
              const active = isLinkActive(link)
              return (
                <a
                  key={link.en}
                  href={link.href}
                  className={`nav-link${active ? ' is-active' : ''}`}
                  onClick={(event) => handleLinkClick(event, link)}
                >
                  <span className="nav-link-cn">{link.label}</span>
                  <small className="nav-link-en">{link.en}</small>
                </a>
              )
            })}
            <button
              type="button"
              className={`nav-cart${cartCount > 0 ? ' has-items' : ''}${cartBump ? ' is-bumping' : ''}${currentPage === 'cart' ? ' is-active' : ''}`}
              aria-label={`打开甄选购物车，${cartCount} 件`}
              onClick={() => {
                setOpen(false)
                onOpenCart?.()
              }}
            >
              <span className="nav-cart-spark" aria-hidden="true">✦</span>
              <span>甄选车</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
          </div>

          <button
            type="button"
            className={`nav-cart-mobile${cartCount > 0 ? ' has-items' : ''}${cartBump ? ' is-bumping' : ''}${currentPage === 'cart' ? ' is-active' : ''}`}
            aria-label={`打开甄选购物车，${cartCount} 件`}
            onClick={() => {
              setOpen(false)
              onOpenCart?.()
            }}
          >
            <span className="nav-cart-spark" aria-hidden="true">✦</span>
            <span>甄选</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          <button
            className={`menu-toggle${open ? ' is-open' : ''}`}
            type="button"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </nav>

        <div className={`mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
          <div className="mobile-menu-inner">
            {links.map((link) => (
              <a
                key={link.en}
                href={link.href}
                className={isLinkActive(link) ? 'is-active' : undefined}
                tabIndex={open ? undefined : -1}
                onClick={(event) => handleLinkClick(event, link)}
              >
                <span>{link.label}</span>
                <small>{link.en}</small>
              </a>
            ))}
            <a
              href="#/styles/women"
              className="mobile-menu-cart"
              tabIndex={open ? undefined : -1}
              onClick={(event) => {
                event.preventDefault()
                setOpen(false)
                onOpenCart?.()
              }}
            >
              <span>✦ 我的甄选清单</span>
              <small>{cartCount} 件待结算</small>
            </a>
          </div>
        </div>
      </div>
      <div
        className="nav-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
      />
    </header>
  )
}
