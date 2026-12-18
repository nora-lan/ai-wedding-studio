import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})
const base = 'http://localhost:5173/'
const errors = []
const check = (ok, label, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${label}${extra ? ' | ' + extra : ''}`)
  if (!ok) process.exitCode = 1
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('desktop: ' + e.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`)
})
await page.goto(base + '#/styles/women', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(900)

// ---------- 1. 导航购物车入口与空状态 ----------
check((await page.locator('.nav-cart').count()) === 1, '导航栏有购物车入口')
check((await page.locator('.cart-badge').count()) === 0, '初始无角标')
await page.locator('.nav-cart').click()
await page.waitForTimeout(300)
check(await page.locator('.cart-drawer').isVisible(), '购物车侧栏可打开')
check((await page.locator('.cart-empty').count()) === 1, '空购物车有引导状态')
check((await page.locator('.cart-checkout').isDisabled()), '空车结算按钮禁用')
await page.locator('.cart-close').click()
await page.waitForTimeout(250)
check((await page.locator('.cart-drawer').count()) === 0, '侧栏可关闭')

// ---------- 2. 款式卡片加入购物车 ----------
check((await page.locator('.dress-add').count()) === 27, '27 张女士款式均有加入购物车按钮')
const firstName = await page.locator('.dress-label h3').first().innerText()
await page.locator('.dress-add').first().click()
await page.waitForTimeout(350)
check(await page.locator('.cart-drawer').isVisible(), '加入后自动打开侧栏')
check((await page.locator('.cart-item').count()) === 1, '购物车有 1 项')
check((await page.locator('.cart-item b').first().innerText()) === firstName, '购物车项名称正确', firstName)
check((await page.locator('.cart-item-price').first().innerText()) === '¥299', '单项价格 ¥299')
check((await page.locator('.cart-total strong').innerText()) === '¥299', '合计 ¥299')
check((await page.locator('.nav-cart .cart-badge').innerText()) === '1', '导航角标为 1')
check((await page.locator('.dress-add.is-added').count()) === 1, '卡片变为已加入状态')
check((await page.locator('.cart-thumb img').count()) === 1, '购物车项显示款式缩略图')
check((await page.locator('.lightbox').count()) === 0, '点击加入未误触大图灯箱')

// ---------- 3. 数量增减 / 移除 / 合计 ----------
await page.locator('.cart-qty button').nth(1).click()
await page.waitForTimeout(200)
check((await page.locator('.cart-total strong').innerText()) === '¥598', '数量 2 → 合计 ¥598')
check((await page.locator('.nav-cart .cart-badge').innerText()) === '2', '角标同步为 2')
await page.locator('.cart-qty button').first().click()
await page.waitForTimeout(200)
check((await page.locator('.cart-total strong').innerText()) === '¥299', '减回 1 → ¥299')
await page.locator('.cart-qty button').first().click()
await page.waitForTimeout(250)
check((await page.locator('.cart-item').count()) === 0, '减到 0 自动移除该项')
check((await page.locator('.cart-checkout').isDisabled()), '清空后结算禁用')

// 再次加入并用移除按钮
await page.locator('.cart-close').click()
await page.waitForTimeout(200)
await page.locator('.dress-add').first().click()
await page.waitForTimeout(300)
await page.locator('.cart-remove').first().click()
await page.waitForTimeout(250)
check((await page.locator('.cart-item').count()) === 0, '移除按钮可用')
await page.locator('.cart-close').click()
await page.waitForTimeout(200)

// ---------- 4. 套餐方案区块 ----------
await page.locator('#packages').scrollIntoViewIfNeeded()
await page.waitForTimeout(500)
check((await page.locator('.pkg-section').count()) === 1, '存在套餐方案区块')
check((await page.locator('.pkg-compare-col').count()) === 2, '市面 vs 我们的对比两栏')
check((await page.locator('.pkg-compare-col.is-ours').innerText()).includes('¥299 起'), '我们的方案 ¥299 起')
check((await page.locator('.pkg-compare-col').first().innerText()).includes('¥990'), '竞品价格带 ¥990–¥8,999')
check((await page.locator('.pkg-row').count()) === 4, '4 档套餐')
const prices = await page.locator('.pkg-price strong').allInnerTexts()
check(prices.join(',') === '¥299,¥499,¥899,¥1,499', '四档价格正确', prices.join(','))
check((await page.locator('.pkg-includes').first().innerText()).includes('5 个动作'), '包含内容含 5 个动作')
await page.locator('.pkg-add').nth(1).click()
await page.waitForTimeout(350)
check((await page.locator('.cart-item').count()) === 1, '套餐可加入购物车')
check((await page.locator('.cart-total strong').innerText()) === '¥499', '套餐合计 ¥499')
check((await page.locator('.cart-item.is-package, .cart-thumb.is-package').count()) >= 1, '套餐项用专属占位缩略图')
await page.locator('.cart-checkout').click()
await page.waitForTimeout(250)
check((await page.locator('.cart-hint').innerText()).includes('¥499'), '结算有订单意向反馈')
await page.locator('.cart-foot-actions button').first().click()
await page.waitForTimeout(250)
check((await page.locator('.cart-item').count()) === 0, '清空购物车可用')
check((await page.locator('.nav-cart .cart-badge').count()) === 0, '角标消失')
await page.locator('.cart-close').click()
await page.waitForTimeout(200)

// ---------- 5. 灯箱内加入 ----------
await page.locator('.dress-card').first().click()
await page.waitForTimeout(350)
check((await page.locator('.lightbox-add').count()) === 1, '大图灯箱有加入购物车')
check((await page.locator('.lightbox-add').innerText()).includes('¥299'), '灯箱标注 ¥299 / 套')
await page.locator('.lightbox-add').click()
await page.waitForTimeout(350)
check(await page.locator('.cart-drawer').isVisible(), '灯箱加入后打开侧栏')
check((await page.locator('.cart-item').count()) === 1, '灯箱加入成功')
await page.keyboard.press('Escape')
await page.waitForTimeout(250)
check((await page.locator('.cart-drawer').count()) === 0, 'ESC 可关闭侧栏')

// ---------- 6. localStorage 持久化 ----------
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('orilux-cart') || '[]'))
check(saved.length === 1 && saved[0].price === 299, '购物车写入 localStorage', JSON.stringify(saved))
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForTimeout(800)
check((await page.locator('.nav-cart .cart-badge').innerText()) === '1', '刷新后角标保留')
await page.locator('.nav-cart').click()
await page.waitForTimeout(300)
check((await page.locator('.cart-item').count()) === 1, '刷新后购物车内容保留')
await page.locator('.cart-close').click()
await page.waitForTimeout(200)

// ---------- 7. 男士礼服页同样可用 + 切换后 key 独立 ----------
await page.goto(base + '#/styles/men', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(800)
check((await page.locator('.dress-add').count()) === 32, '男士 32 款也有加入按钮')
check((await page.locator('.pkg-row').count()) === 4, '男士页同样有套餐方案')
await page.locator('.dress-add').first().click()
await page.waitForTimeout(350)
check((await page.locator('.cart-item').count()) === 2, '男女款式可共存于购物车')
await page.locator('.cart-close').click()
await page.waitForTimeout(200)

// ---------- 8. 移动端 ----------
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
mobile.on('pageerror', (e) => errors.push('mobile: ' + e.message))
await mobile.goto(base + '#/styles/women', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(900)
check((await mobile.locator('.nav-cart-mobile').isVisible()), '移动端有独立购物车按钮')
check((await mobile.locator('.nav-cart').isVisible()) === false, '桌面购物车按钮在移动端隐藏')
await mobile.locator('.dress-add').first().click()
await mobile.waitForTimeout(400)
check(await mobile.locator('.cart-drawer').isVisible(), '移动端可打开侧栏')
const drawerBox = await mobile.locator('.cart-drawer').boundingBox()
check(drawerBox && drawerBox.width <= 391, '侧栏不超出手机宽度', drawerBox ? String(Math.round(drawerBox.width)) : 'null')
await mobile.locator('.cart-close').click()
await mobile.waitForTimeout(300)
check((await mobile.locator('.cart-drawer').count()) === 0, '移动端关闭按钮可用')
await mobile.close()

// ---------- 9. 桌面点遮罩关闭 ----------
await page.goto(base + '#/styles/women', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(700)
await page.locator('.nav-cart').click()
await page.waitForTimeout(300)
await page.locator('.cart-overlay').click({ position: { x: 20, y: 20 } })
await page.waitForTimeout(300)
check((await page.locator('.cart-drawer').count()) === 0, '桌面点遮罩可关闭')

console.log('---')
check(errors.length === 0, '无 JS / HTTP 错误', errors.join(' | ') || 'clean')
await browser.close()
