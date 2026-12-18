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

const featured = [
  ['playful-ivory', '俏皮白纱', 'gallery-01'],
  ['cloud-champagne', '云朵香槟', 'gallery-04'],
  ['vows-1314', '十三点十四', 'gallery-08'],
  ['korean-note', '韩式手记', 'gallery-17'],
  ['lilac-meadow', '粉紫花田', 'gallery-21'],
  ['crimson-celebration', '朱红喜事', 'gallery-26'],
  ['satin-vow', '缎光誓约', 'gallery-29'],
  ['blue-bliss', '幸福请降临', 'gallery-30'],
]

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('desktop: ' + e.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`)
})
await page.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1000)
await page.locator('#portfolio').scrollIntoViewIfNeeded()
await page.waitForTimeout(600)

// ---------- 1. 首页精选内容来自作品集 ----------
check((await page.locator('.work-card.is-gallery-link').count()) === 8, '首页 8 张作品集精选卡片')
check((await page.locator('.work-cta').count()) === 1, '保留末尾 CTA 卡片')
const hrefs = await page.locator('.work-card.is-gallery-link').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')))
const srcs = await page.locator('.work-card.is-gallery-link img').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('src')))
check(
  hrefs.every((h, i) => h === `#/gallery/${featured[i][0]}`),
  '每张卡片 href 指向对应作品',
  hrefs.join(','),
)
check(
  srcs.every((s, i) => s === `/images/gallery/${featured[i][2]}.webp`),
  '卡片图片均为作品集真实样片',
  srcs.join(','),
)
check((await page.locator('.work-view').count()) === 8, '每张卡片带「查看作品」提示')
const tags = await page.locator('.work-card.is-gallery-link .work-tag').allInnerTexts()
check(new Set(tags).size === 6, '精选覆盖 6 大风格', tags.join('/'))

// ---------- 2. 轮播仍可拖动 ----------
const track = page.locator('.carousel')
const box = await track.boundingBox()
await page.mouse.move(box.x + box.width - 90, box.y + box.height / 2)
await page.mouse.down()
await page.mouse.move(box.x + 90, box.y + box.height / 2, { steps: 14 })
await page.mouse.up()
await page.waitForTimeout(450)
const scrollLeft = await track.evaluate((el) => Math.round(el.scrollLeft))
check(scrollLeft > 0, '精选轮播仍可拖动', String(scrollLeft))

// ---------- 3. 点击卡片跳到对应作品 ----------
for (const [setId, title, cover] of [featured[0], featured[3], featured[6]]) {
  await page.goto(base + '#home', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(700)
  await page.locator(`.work-card.is-gallery-link[href="#/gallery/${setId}"]`).click()
  await page.waitForTimeout(500)
  check((await page.evaluate(() => location.hash)) === `#/gallery/${setId}`, `点击后地址 #/gallery/${setId}`, await page.evaluate(() => location.hash))
  check((await page.locator('.gp-card').count()) === 16, `已进入作品集页面（${title}）`)
  check(await page.locator('.gp-lightbox').isVisible(), `自动打开「${title}」详情`)
  check((await page.locator('.gp-reader-meta h3').innerText()) === title, `详情标题为「${title}」`)
  check((await page.locator('.gp-detail-hero').getAttribute('src')).includes(cover), `主图为 ${cover}`)
  await page.locator('.gp-reader-close').click()
  await page.waitForTimeout(250)
  check((await page.locator('.gp-lightbox').count()) === 0, '关闭详情')
  check((await page.evaluate(() => location.hash)) === '#/gallery', '关闭后地址回到 #/gallery')
}

// ---------- 4. 直接访问带作品 id 的地址 ----------
await page.goto(base + '#/gallery/satin-vow', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(900)
check((await page.locator('.gp-reader-meta h3').innerText()) === '缎光誓约', '直链可打开对应作品')
check((await page.locator('.gp-detail-hero').getAttribute('src')).includes('gallery-29'), '直链主图正确')
await page.keyboard.press('Escape')
await page.waitForTimeout(250)
check((await page.evaluate(() => location.hash)) === '#/gallery', 'ESC 关闭后地址清理')

// ---------- 5. iframe 受限地址修改时仍能跳转 ----------
const frame = await browser.newPage({ viewport: { width: 1024, height: 800 } })
frame.on('pageerror', (e) => errors.push('iframe: ' + e.message))
await frame.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await frame.waitForTimeout(900)
await frame.evaluate(() => {
  window.history.replaceState = () => { throw new Error('blocked') }
})
await frame.locator('.work-card.is-gallery-link').first().click()
await frame.waitForTimeout(600)
check((await frame.locator('.gp-card').count()) === 16, '地址受限时仍进入作品集')
check(await frame.locator('.gp-lightbox').isVisible(), '地址受限时仍打开对应作品')
await frame.close()

// ---------- 6. 移动端 ----------
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
mobile.on('pageerror', (e) => errors.push('mobile: ' + e.message))
await mobile.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(900)
await mobile.locator('.work-card.is-gallery-link').first().scrollIntoViewIfNeeded()
await mobile.locator('.work-card.is-gallery-link').first().click()
await mobile.waitForTimeout(600)
check(await mobile.locator('.gp-lightbox').isVisible(), '移动端点击卡片打开对应作品')
check((await mobile.locator('.gp-reader-meta h3').innerText()) === '俏皮白纱', '移动端作品名正确')
await mobile.close()

// ---------- 7. 原有「全部作品」入口不受影响 ----------
await page.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(800)
await page.locator('.carousel-controls a').filter({ hasText: '全部作品' }).click()
await page.waitForTimeout(600)
check((await page.evaluate(() => location.hash)) === '#/gallery', '「全部作品」入口仍到 #/gallery')
check((await page.locator('.gp-lightbox').count()) === 0, '全部作品入口不自动打开详情')

console.log('---')
check(errors.length === 0, '无 JS / HTTP 错误', errors.join(' | ') || 'clean')
await browser.close()
