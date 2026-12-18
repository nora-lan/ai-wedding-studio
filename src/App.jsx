import { useCallback, useEffect, useRef, useState } from 'react'
import { createDefaultCombos } from './data/journalData.js'
import { generateSelectionPoster } from './utils/selectionPoster.js'
import NavBar from './components/NavBar.jsx'
import Hero from './components/Hero.jsx'
import Portfolio from './components/Portfolio.jsx'
import HomeFilmsTeaser from './components/HomeFilmsTeaser.jsx'
import WeddingFilms from './components/WeddingFilms.jsx'
import GalleryPage from './components/GalleryPage.jsx'
import PricingPage from './components/PricingPage.jsx'
import CartPage from './components/CartPage.jsx'
import CheckoutModal from './components/CheckoutModal.jsx'

function getRouteFromHash() {
  const hash = window.location.hash
  if (hash.startsWith('#/cart')) {
    return { page: 'cart', filmId: null }
  }
  if (hash.startsWith('#/pricing')) {
    return { page: 'pricing', filmId: null }
  }
  if (hash.startsWith('#/journal')) {
    return { page: 'journal', filmId: null }
  }
  if (hash.startsWith('#/gallery')) {
    const [, setId] = hash.match(/^#\/gallery\/([^/?#]+)/) || []
    return { page: 'gallery', filmId: null, setId: setId || null }
  }
  if (hash.startsWith('#/styles')) {
    const [, gender] = hash.match(/^#\/styles\/([^/?#]+)/) || []
    return { page: 'styles', gender: gender === 'men' ? 'men' : 'women', filmId: null }
  }
  if (hash.startsWith('#/films')) {
    const [, filmId] = hash.match(/^#\/films\/([^/?#]+)/) || []
    return { page: 'films', filmId: filmId || null }
  }
  return { page: 'home', filmId: null }
}

function syncHash(nextHash) {
  try {
    if (window.location.hash === nextHash) return
    const { pathname, search } = window.location
    window.history.replaceState(null, '', `${pathname}${search}${nextHash}`)
  } catch {
    // 地址栏同步失败时，页面内容仍由 React 状态决定
  }
}

function safeScrollTop() {
  try {
    window.scrollTo({ top: 0, behavior: 'auto' })
  } catch {
    // 忽略受限环境下的滚动异常
  }
}

const CART_KEY = 'orilux-cart-v4'

function readCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(saved)
      ? saved.filter((item) => item && typeof item.key === 'string' && Number.isFinite(item.price))
      : []
  } catch {
    return []
  }
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromHash)
  const [cart, setCart] = useState(readCart)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [customer, setCustomer] = useState({ name: '', date: '', note: '' })
  // 每件婚纱商品各自的一组（5 套）动作/背景搭配，按 item.key 存储
  const [combosByItem, setCombosByItem] = useState({})
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const getCombos = useCallback(
    (key) => combosByItem[key] || createDefaultCombos(),
    [combosByItem],
  )
  const updateCombo = useCallback((key, index, field, value) => {
    setCombosByItem((prev) => {
      const current = prev[key] || createDefaultCombos()
      const next = current.map((combo, i) =>
        i === index ? { ...combo, [field]: value } : combo,
      )
      return { ...prev, [key]: next }
    })
  }, [])
  const resetCombos = useCallback((key) => {
    setCombosByItem((prev) => ({ ...prev, [key]: createDefaultCombos() }))
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // 隐私模式下 localStorage 不可写，不影响本次会话使用
    }
  }, [cart])

  const showToast = useCallback((message, type = 'added') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast({ message, type, id: Date.now() })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, 2800)
  }, [])

  useEffect(
    () => () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    },
    [],
  )

  // 甄选 / 取消甄选双向切换：已甄选时再次点击即刻移除，不打断浏览流
  const toggleCartItem = useCallback(
    (item, matchKeys = null) => {
      const keysToCheck = Array.isArray(matchKeys) && matchKeys.length > 0 ? matchKeys : [item.key]
      const exists = cart.some((entry) => keysToCheck.includes(entry.key))
      if (exists) {
        setCart((prev) => prev.filter((entry) => !keysToCheck.includes(entry.key)))
        showToast(`已取消甄选「${item.name}」`, 'removed')
        return false
      }
      setCart((prev) => [...prev, { ...item, qty: 1 }])
      showToast(`✦ 已加入甄选「${item.name}」`, 'added')
      return true
    },
    [cart, showToast],
  )

  // 立即锁档预定：确保当前项在结算清单内并直接唤起黑金高定收银台
  const quickCheckout = (item) => {
    setCart((prev) => {
      const found = prev.find((entry) => entry.key === item.key)
      if (found) return prev
      return [...prev, { ...item, qty: 1 }]
    })
    setCheckoutOpen(true)
  }

  const openCartCheckout = () => {
    setCheckoutOpen(true)
  }

  // 点击「生成专属甄选单」直接生成高清长图并下载：
  // 图中包含婚纱照缩略图、每件商品记录的 5 套动作/背景搭配、婚礼视频与顾问二维码。
  const [exportingPoster, setExportingPoster] = useState(false)
  const exportSelectionPoster = async () => {
    if (cart.length === 0 || exportingPoster) return
    setExportingPoster(true)
    try {
      const now = new Date()
      const yyyy = now.getFullYear()
      const mm = String(now.getMonth() + 1).padStart(2, '0')
      const dd = String(now.getDate()).padStart(2, '0')
      const hh = String(now.getHours()).padStart(2, '0')
      const mi = String(now.getMinutes()).padStart(2, '0')
      const orderNo = `ORX-${yyyy}${mm}${dd}-${String(Math.floor(1000 + Math.random() * 9000))}`
      const createdAt = `${yyyy}-${mm}-${dd} ${hh}:${mi}`

      const comboSections = cart
        .filter((item) => item.kind !== 'film')
        .map((item) => ({
          name: item.name,
          combos: (getCombos(item.key) || []).filter((c) => c && (c.action || c.backdrop)),
        }))
        .filter((section) => section.combos.length > 0)

      const dataUrl = await generateSelectionPoster({
        items: cart,
        orderNo,
        createdAt,
        customer,
        comboSections,
      })
      if (!dataUrl) throw new Error('empty poster')

      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `曜境光影-专属定制甄选单-${orderNo}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      showToast('甄选单图片已生成并下载，请发送给婚纱顾问', 'exported')
    } catch {
      showToast('图片生成失败，请稍后重试', 'error')
    } finally {
      setExportingPoster(false)
    }
  }

  const handlePaymentComplete = (paidKeys = []) => {
    if (paidKeys.length > 0) {
      setCart((prev) => prev.filter((entry) => !paidKeys.includes(entry.key)))
    }
  }

  const setCartQty = (key, qty) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((entry) => entry.key !== key)
        : prev.map((entry) => (entry.key === key ? { ...entry, qty: Math.min(9, qty) } : entry)),
    )
  }

  const removeCartItem = (key) => setCart((prev) => prev.filter((entry) => entry.key !== key))
  const clearCart = () => setCart([])

  const mergeCouplePair = (prev, womenKey, menKey) => {
    const women = prev.find((it) => it.key === womenKey)
    const men = prev.find((it) => it.key === menKey)
    if (!women || !men) return prev

    const coupleKey = `style:couple:${women.key}|${men.key}`
    const womenPart = { ...women, qty: 1 }
    const menPart = { ...men, qty: 1 }

    const next = prev
      .map((it) => {
        if (it.key === womenKey || it.key === menKey) {
          return it.qty > 1 ? { ...it, qty: it.qty - 1 } : null
        }
        return it
      })
      .filter(Boolean)

    const existingCouple = next.find((it) => it.key === coupleKey)
    if (existingCouple) {
      return next.map((it) =>
        it.key === coupleKey ? { ...it, qty: Math.min(9, it.qty + 1) } : it,
      )
    }

    return [
      ...next,
      {
        key: coupleKey,
        kind: 'style',
        isCouple: true,
        name: `${women.name} × ${men.name}`,
        subtitle: '双人高定造型（女士婚纱＋男士礼服）· 算 1 件（5 套 / 50 张照片 / 15 张精修）',
        image: women.image,
        secondaryImage: men.image,
        price: 299,
        qty: 1,
        coupleParts: [womenPart, menPart],
      },
    ]
  }

  const pairCartItems = (keyA, keyB) => {
    const womenKey = keyA.startsWith('style:women:') ? keyA : keyB
    const menKey = keyA.startsWith('style:men:') ? keyA : keyB
    if (!womenKey.startsWith('style:women:') || !menKey.startsWith('style:men:')) return
    setCart((prev) => mergeCouplePair(prev, womenKey, menKey))
    showToast('✦ 已合并为 1 件双人高定造型（5 套 / 50 张照片 / 15 张精修）', 'added')
  }

  const autoPairCartItems = () => {
    let pairedCount = 0
    setCart((prev) => {
      let current = [...prev]
      while (true) {
        const w = current.find((it) => it.key.startsWith('style:women:'))
        const m = current.find((it) => it.key.startsWith('style:men:'))
        if (!w || !m) break
        current = mergeCouplePair(current, w.key, m.key)
        pairedCount += 1
      }
      return current
    })
    if (pairedCount > 0) {
      showToast(`✦ 已自动合并 ${pairedCount} 组双人造型（每组算 1 套）`, 'added')
    }
  }

  const unpairCartItem = (coupleKey) => {
    setCart((prev) => {
      const target = prev.find((it) => it.key === coupleKey)
      if (!target || !Array.isArray(target.coupleParts)) return prev
      const next = prev
        .map((it) => (it.key === coupleKey ? (it.qty > 1 ? { ...it, qty: it.qty - 1 } : null) : it))
        .filter(Boolean)

      target.coupleParts.forEach((part) => {
        const idx = next.findIndex((it) => it.key === part.key)
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: Math.min(9, next[idx].qty + 1) }
        } else {
          next.push({ ...part, qty: 1 })
        }
      })
      return next
    })
    showToast('已拆分为单独礼服款式', 'removed')
  }

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  useEffect(() => {
    const onLocationChange = () => setRoute(getRouteFromHash())
    window.addEventListener('hashchange', onLocationChange)
    window.addEventListener('popstate', onLocationChange)
    return () => {
      window.removeEventListener('hashchange', onLocationChange)
      window.removeEventListener('popstate', onLocationChange)
    }
  }, [])

  const navigateTo = (targetPage, targetParam = null) => {
    if (targetPage === 'cart') {
      setRoute({ page: 'cart', filmId: null })
      syncHash('#/cart')
      safeScrollTop()
      return
    }

    if (targetPage === 'pricing') {
      setRoute({ page: 'pricing', filmId: null })
      syncHash('#/pricing')
      safeScrollTop()
      return
    }

    if (targetPage === 'journal') {
      setRoute({ page: 'journal', filmId: null })
      syncHash('#/journal')
      safeScrollTop()
      return
    }

    if (targetPage === 'gallery') {
      const setId = typeof targetParam === 'string' && targetParam ? targetParam : null
      setRoute({ page: 'gallery', filmId: null, setId })
      syncHash(setId ? `#/gallery/${setId}` : '#/gallery')
      safeScrollTop()
      return
    }

    if (targetPage === 'styles') {
      const gender = targetParam === 'men' ? 'men' : 'women'
      setRoute({ page: 'styles', gender, filmId: null })
      syncHash(`#/styles/${gender}`)
      safeScrollTop()
      return
    }

    if (targetPage === 'films') {
      const filmId = typeof targetParam === 'string' && targetParam ? targetParam : null
      const nextHash = filmId ? `#/films/${filmId}` : '#/films'
      setRoute({ page: 'films', filmId })
      syncHash(nextHash)
      return
    }

    const sectionId = typeof targetParam === 'string' ? targetParam : null
    const nextHash = sectionId ? `#${sectionId}` : '#home'
    setRoute({ page: 'home', filmId: null })
    syncHash(nextHash)

    window.requestAnimationFrame(() => {
      try {
        if (sectionId && sectionId !== 'home') {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      } catch {
        // 忽略受限环境下的滚动异常
      }
    })
  }

  const handleSetChange = (setId) => {
    const next = setId || null
    setRoute((prev) => ({ ...prev, setId: next }))
    syncHash(next ? `#/gallery/${next}` : '#/gallery')
  }

  return (
    <>
      <NavBar
        currentPage={route.page}
        currentGender={route.gender}
        onNavigate={navigateTo}
        cartCount={cartCount}
        onOpenCart={() => navigateTo('cart')}
      />
      <main>
        {route.page === 'cart' ? (
          <CartPage
            items={cart}
            onBack={() => navigateTo('home', 'home')}
            onSetQty={setCartQty}
            onRemove={removeCartItem}
            onClear={clearCart}
            onPairItems={pairCartItems}
            onAutoPair={autoPairCartItems}
            onUnpairItem={unpairCartItem}
            onGoGallery={() => navigateTo('gallery')}
            onGoStyles={() => navigateTo('styles', 'women')}
            onProceedCheckout={exportSelectionPoster}
            customer={customer}
            setCustomer={setCustomer}
            getCombos={getCombos}
            onUpdateCombo={updateCombo}
            onResetCombos={resetCombos}
          />
        ) : route.page === 'pricing' ? (
          <PricingPage
            onBack={() => navigateTo('home', 'home')}
            onOpenFilms={() => navigateTo('films')}
            onOpenGallery={() => navigateTo('gallery')}
            onToggleCart={toggleCartItem}
            cart={cart}
          />
        ) : route.page === 'gallery' || route.page === 'styles' || route.page === 'journal' ? (
          <GalleryPage
            initialSection={
              route.page === 'styles' ? 'styles' : route.page === 'journal' ? 'journal' : 'sets'
            }
            onSectionChange={(section) => {
              if (section === 'styles') navigateTo('styles', route.gender || 'women')
              else if (section === 'journal') navigateTo('journal')
              else navigateTo('gallery')
            }}
            stylesGender={route.gender || 'women'}
            onStylesGenderChange={(gender) => navigateTo('styles', gender)}
            initialSetId={route.setId}
            onSetChange={handleSetChange}
            onBack={() => navigateTo('home', 'home')}
            onOpenStyles={() => navigateTo('styles', 'women')}
            onOpenCart={() => navigateTo('cart')}
            onToggleCart={toggleCartItem}
            onQuickCheckout={quickCheckout}
            cart={cart}
          />
        ) : route.page === 'films' ? (
          <WeddingFilms
            key={route.filmId || 'all'}
            initialFilmId={route.filmId}
            onBack={() => navigateTo('home', 'home')}
            onToggleCart={toggleCartItem}
            onQuickCheckout={quickCheckout}
            cart={cart}
          />
        ) : (
          <>
            <Hero
              onOpenFilms={(filmId) => navigateTo('films', filmId)}
              onOpenGallery={() => navigateTo('gallery')}
              onOpenSet={(setId) => navigateTo('gallery', setId)}
              onOpenStyles={() => navigateTo('styles', 'women')}
            />
            <Portfolio
              onOpenFilms={(filmId) => navigateTo('films', filmId)}
              onOpenGallery={() => navigateTo('gallery')}
              onOpenSet={(setId) => navigateTo('gallery', setId)}
              onToggleCart={toggleCartItem}
              cart={cart}
            />
            <HomeFilmsTeaser
              onOpenFilms={(filmId) => navigateTo('films', filmId)}
              onOpenPricing={() => navigateTo('pricing')}
            />
          </>
        )}
      </main>

      {toast && (route.page !== 'cart' || toast.type === 'exported' || toast.type === 'error') && !checkoutOpen && (
        <div
          key={toast.id}
          className={`selection-toast is-${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          {toast.type === 'added' && (
            <button
              type="button"
              onClick={() => {
                setToast(null)
                navigateTo('cart')
              }}
            >
              查看甄选车 ({cartCount}) →
            </button>
          )}
        </div>
      )}

      {checkoutOpen && (
        <CheckoutModal
          items={cart}
          customer={customer}
          getCombos={getCombos}
          onClose={() => setCheckoutOpen(false)}
          onComplete={handlePaymentComplete}
        />
      )}
    </>
  )
}
