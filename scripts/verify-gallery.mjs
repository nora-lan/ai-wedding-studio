import fs from 'node:fs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})
const base = 'http://localhost:5173/'
const errors = []
const pad = (n) => String(n).padStart(2, '0')
const check = (ok, label, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${label}${extra ? ' | ' + extra : ''}`)
  if (!ok) process.exitCode = 1
}

// ---------- 1. 桌面端直开作品集（16 组作品） ----------
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('desktop: ' + e.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`)
})
await page.goto(base + '#/gallery', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1200)

const h1 = (await page.locator('h1').first().innerText()).replace(/\n/g, ' ')
check(h1.includes('Every frame'), 'hero 标题', h1)
check((await page.locator('.gp-filter-tab').count()) === 7, '分类数量 7')
check((await page.locator('.gp-card').count()) === 16, '作品卡片 16 组', String(await page.locator('.gp-card').count()))
check((await page.locator('.gp-card-count').count()) === 16, '每组显示张数角标')
check((await page.locator('.gp-stats').innerText()).includes('31'), 'hero 统计同步 31 张', (await page.locator('.gp-stats').innerText()).replace(/\n/g, ' '))

const covers = await page.locator('.gp-card img').evaluateAll((nodes) =>
  nodes.map((n) => n.getAttribute('src')),
)
check(new Set(covers).size === 16, '封面无重复')
const allUrls = Array.from({ length: 31 }, (_, i) => `/images/gallery/gallery-${String(i + 1).padStart(2, '0')}.webp`)
const bad = []
for (const src of allUrls) {
  const res = await page.request.get(base.replace(/\/$/, '') + src)
  if (res.status() !== 200) bad.push(`${src}:${res.status()}`)
}
check(bad.length === 0, '31 张样片 URL 均 200', bad.join(',') || 'all ok')

await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await page.waitForTimeout(2200)
const loaded = await page.locator('.gp-card img').evaluateAll(
  (nodes) => nodes.filter((n) => n.complete && n.naturalWidth > 0).length,
)
check(loaded === 16, '滚动后封面懒加载完成', `${loaded}/16`)

// ---------- 2. 分类筛选（数字为作品组数） ----------
const categories = [
  ['复古光影', 5],
  ['中式红妆', 2],
  ['花漾彩纱', 5],
  ['极简白纱', 1],
  ['韩式胶片', 2],
]
for (const [label, count] of categories) {
  await page.getByRole('tab', { name: new RegExp(label) }).click()
  await page.waitForTimeout(350)
  const n = await page.locator('.gp-card').count()
  check(n === count, `筛选「${label}」`, `${n} 组 (期望 ${count})`)
}
await page.getByRole('tab', { name: /全部作品/ }).click()
await page.waitForTimeout(350)
check((await page.locator('.gp-card').count()) === 16, '切回全部作品')

// ---------- 3. 上下拼接长图查看器 ----------
await page.locator('.gp-card').first().click()
await page.waitForTimeout(400)
check(await page.locator('.gp-lightbox').isVisible(), '长图查看器打开')
check((await page.locator('.gp-detail-hero').count()) === 1, '渲染一张主图')
check((await page.locator('.gp-detail-hero').getAttribute('src')) === '/images/gallery/gallery-01.webp', '首组主图 gallery-01')
check((await page.locator('.gp-reader-meta h3').innerText()) === '俏皮白纱', '显示作品名')
check((await page.locator('.gp-reader-count').innerText()).includes('03'), '显示组内张数 03')
check((await page.locator('.gp-reader-save').getAttribute('download'))?.includes('ORILUX'), '可保存本组长图')
const oldControls = await Promise.all([
  page.locator('.gp-lb-dots').count(),
  page.locator('.gp-lb-steps').count(),
  page.locator('.gp-lb-figure').count(),
  page.locator('.gp-lb-nav').count(),
  page.locator('.gp-lb-setnav').count(),
])
check(oldControls.every((n) => n === 0), '已移除单张切换控件（简洁长图）', oldControls.join(','))

// 16 组上下拼接长图均可访问
const longshotUrls = Array.from({ length: 16 }, (_, i) => `/images/gallery-sets/set-${pad(i + 1)}.jpg`)
const badLongshots = []
for (const src of longshotUrls) {
  const res = await page.request.get(base.replace(/\/$/, '') + src)
  if (res.status() !== 200) badLongshots.push(`${src}:${res.status()}`)
}
check(badLongshots.length === 0, '16 组长图 URL 均 200', badLongshots.join(',') || 'all ok')

const readerInfo = await page.locator('.gp-reader').evaluate((el) => ({ sh: el.scrollHeight, ch: el.clientHeight, top: el.scrollTop }))
check(readerInfo.sh > readerInfo.ch + 200, '长图内容超出视口可滚动', JSON.stringify(readerInfo))
check(
  await page.locator('.gp-detail-hero').evaluate((el) => el.complete && el.naturalWidth > 0),
  '主图加载完成',
)
await page.locator('.gp-reader').hover()
await page.mouse.wheel(0, 600)
await page.waitForTimeout(450)
const afterWheel = await page.locator('.gp-reader').evaluate((el) => Math.round(el.scrollTop))
check(afterWheel > 0, '滚轮向下浏览长图', String(afterWheel))
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(800)
const afterDown = await page.locator('.gp-reader').evaluate((el) => Math.round(el.scrollTop))
check(afterDown > afterWheel, '↓ 继续向下翻动', `${afterWheel} -> ${afterDown}`)
await page.keyboard.press('ArrowUp')
await page.waitForTimeout(800)
check((await page.locator('.gp-reader').evaluate((el) => Math.round(el.scrollTop))) < afterDown, '↑ 向上翻回')
await page.keyboard.press('Escape')
await page.waitForTimeout(250)
check((await page.locator('.gp-lightbox').count()) === 0, 'ESC 关闭长图查看器')

// ---------- 3b. 新增合照：缎光誓约（29+31）与幸福请降临（30） ----------
await page.getByRole('tab', { name: /复古光影/ }).click()
await page.waitForTimeout(300)
const satinCard = page.locator('.gp-card').filter({ hasText: '缎光誓约' })
check((await satinCard.count()) === 1, '复古光影下出现「缎光誓约」')
check((await satinCard.locator('.gp-card-count').innerText()).includes('02'), '该组角标 02 张')
await satinCard.click()
await page.waitForTimeout(350)
check((await page.locator('.gp-detail-hero').getAttribute('src')) === '/images/gallery/gallery-29.webp', '新组主图 gallery-29')
check((await page.locator('.gp-reader-count').innerText()).includes('02'), '长图标注 02 张')
check((await page.locator('.gp-reader-meta h3').innerText()) === '缎光誓约', '显示新组作品名')
check(
  await page.locator('.gp-detail-hero').evaluate((el) => el.complete && el.naturalWidth > 0),
  '新组主图已加载',
)
check((await page.locator('.gp-offer-photo').count()) >= 1, '主图与介绍之后还有别的照片')
await page.keyboard.press('Escape')
await page.waitForTimeout(200)

await page.getByRole('tab', { name: /韩式胶片/ }).click()
await page.waitForTimeout(300)
const blissCard = page.locator('.gp-card').filter({ hasText: '幸福请降临' })
check((await blissCard.count()) === 1, '韩式胶片下出现「幸福请降临」')
await blissCard.click()
await page.waitForTimeout(300)
check((await page.locator('.gp-detail-hero').getAttribute('src')) === '/images/gallery/gallery-30.webp', '该组主图 gallery-30')
check((await page.locator('.gp-reader-count').innerText()).includes('01'), '单张作品标注 01 张')
await page.keyboard.press('Escape')
await page.waitForTimeout(200)
await page.getByRole('tab', { name: /全部作品/ }).click()
await page.waitForTimeout(250)

// ---------- 4. 导航与首页入口 ----------
await page.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1000)
await page.locator('.nav-left a').filter({ hasText: '作品集' }).click()
await page.waitForTimeout(700)
check(
  (await page.evaluate(() => location.hash)) === '#/gallery' &&
    (await page.locator('.gp-card').count()) === 16,
  '导航「作品集」跳转',
  await page.evaluate(() => location.hash),
)
await page.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1000)
await page.locator('.carousel-controls a').filter({ hasText: '全部作品' }).click()
await page.waitForTimeout(700)
check(
  (await page.evaluate(() => location.hash)) === '#/gallery' &&
    (await page.locator('.gp-card').count()) === 16,
  '首页「全部作品」入口跳转',
  await page.evaluate(() => location.hash),
)

// ---------- 5. iframe 受限地址修改 ----------
const frame = await browser.newPage({ viewport: { width: 1024, height: 800 } })
frame.on('pageerror', (e) => errors.push('iframe: ' + e.message))
await frame.goto(base + '#home', { waitUntil: 'domcontentloaded' })
await frame.waitForTimeout(900)
await frame.evaluate(() => {
  window.history.replaceState = () => { throw new Error('blocked') }
})
await frame.locator('.nav-left a').filter({ hasText: '作品集' }).click()
await frame.waitForTimeout(700)
check((await frame.locator('.gp-card').count()) === 16, '地址修改受限时仍能切到作品集')
await frame.close()

// ---------- 6. 移动端 ----------
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
mobile.on('pageerror', (e) => errors.push('mobile: ' + e.message))
await mobile.goto(base + '#/gallery', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(1100)
const cols = await mobile.locator('.gp-masonry').evaluate((el) => getComputedStyle(el).columnCount)
check(cols === '2', '移动端 2 列瀑布流', cols)
const barInfo = await mobile.locator('.gp-filter-bar').evaluate((el) => {
  const tabs = [...el.querySelectorAll('.gp-filter-tab')]
  const br = el.getBoundingClientRect()
  return {
    tabs: tabs.length,
    clipped: tabs.filter((t) => {
      const r = t.getBoundingClientRect()
      return r.left < br.left - 1 || r.right > br.right + 1
    }).length,
  }
})
check(barInfo.tabs === 7 && barInfo.clipped === 0, '移动端 7 个分类完整无裁切', JSON.stringify(barInfo))
check((await mobile.locator('.gp-card').count()) === 16, '移动端 16 组作品')
await mobile.locator('.gp-card').first().click()
await mobile.waitForTimeout(400)
check(await mobile.locator('.gp-lightbox').isVisible(), '移动端长图查看器可用')
const mobileReader = await mobile.locator('.gp-reader').evaluate((el) => {
  el.scrollTop = 600
  return { top: Math.round(el.scrollTop), sh: el.scrollHeight, ch: el.clientHeight }
})
check(mobileReader.top > 0 && mobileReader.sh > mobileReader.ch, '移动端可上下滑动长图', JSON.stringify(mobileReader))
check(
  await mobile.locator('.gp-detail-hero').evaluate((el) => el.complete && el.naturalWidth > 0),
  '移动端主图加载完成',
)
check((await mobile.locator('.gp-offer-price').innerText()).includes('299'), '移动端文字介绍价格 ¥299')
check((await mobile.locator('.gp-offer-photo').count()) >= 3, '移动端往下有别的照片')
const offerBox = await mobile.evaluate(() => {
  const el = document.querySelector('.gp-offer-screen')
  return { sw: el.scrollWidth, cw: el.clientWidth }
})
check(offerBox.sw <= offerBox.cw + 2, '移动端详情卡无横向溢出', JSON.stringify(offerBox))
await mobile.locator('.gp-reader-close').click()
await mobile.waitForTimeout(200)
check((await mobile.locator('.gp-lightbox').count()) === 0, '移动端长图查看器关闭')
check((await mobile.locator('.gp-offer-screen').count()) === 0, '移动端关闭后详情模块不残留')
await mobile.close()

// ---------- 7. 分类栏溢出拖拽（人为制造） ----------
const narrow = await browser.newPage({ viewport: { width: 700, height: 800 } })
narrow.on('pageerror', (e) => errors.push('overflow: ' + e.message))
await narrow.goto(base + '#/gallery', { waitUntil: 'domcontentloaded' })
await narrow.addStyleTag({ content: '.gp-filter-bar { flex-wrap: nowrap !important; overflow-x: auto !important; cursor: grab !important; }' })
await narrow.evaluate(() => window.dispatchEvent(new Event('resize')))
await narrow.waitForTimeout(900)
check((await narrow.locator('.gp-filter-arrows').count()) === 1, '溢出时显示箭头')
const box = await narrow.locator('.gp-filter-bar').boundingBox()
const y = box.y + box.height / 2 - 10
await narrow.mouse.move(box.x + Math.min(480, box.width - 60), y)
await narrow.mouse.down()
await narrow.mouse.move(box.x + Math.min(300, box.width - 140), y, { steps: 8 })
await narrow.mouse.move(box.x + 60, y, { steps: 12 })
await narrow.mouse.up()
await narrow.waitForTimeout(300)
const sl = await narrow.locator('.gp-filter-bar').evaluate((el) => Math.round(el.scrollLeft))
check(sl > 0, '分类栏可拖拽', `scrollLeft=${sl}`)
check((await narrow.locator('.gp-card').count()) === 16, '拖拽不误触发筛选')
await narrow.getByRole('button', { name: '向左浏览分类' }).click()
await narrow.waitForTimeout(700)
check((await narrow.locator('.gp-filter-bar').evaluate((el) => Math.round(el.scrollLeft))) < sl, '左箭头生效')
await narrow.close()

// ---------- 8. 水印与底部合成长图 ----------
const master = 'scripts/.master-images/gallery/gallery-29.webp'
const stamped = 'public/images/gallery/gallery-29.webp'
check(
  fs.existsSync(master) && !fs.readFileSync(master).equals(fs.readFileSync(stamped)),
  '照片已叠加品牌水印（无水印母版保留）',
)
const collageRes = await page.request.get(base + 'images/gallery-collage.jpg')
check(collageRes.status() === 200, '合成长图可访问', String(collageRes.status()))
await page.goto(base + '#/gallery', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(900)
check((await page.locator('.gp-collage').count()) === 1, '底部存在作品合成区块')
check((await page.locator('.gp-collage-art img').count()) === 1, '合成长图已渲染')
await page.locator('.gp-collage-art img').scrollIntoViewIfNeeded()
await page.waitForTimeout(800)
check(
  await page.locator('.gp-collage-art img').evaluate((el) => el.complete && el.naturalWidth > 0),
  '合成长图加载完成',
)
check((await page.locator('.gp-collage-download').getAttribute('download'))?.includes('ORILUX'), '下载长图按钮')

// ---------- 8a. 作品集列表（详情页外）可直接加入购物车 ----------
check((await page.locator('.gp-card-add').count()) === 16, '16 组卡片都有加入购物车按钮')
await page.locator('.gp-card-add').first().click()
await page.waitForTimeout(300)
check(await page.locator('.cart-drawer').isVisible(), '列表页加入后打开购物车')
check((await page.locator('.cart-item b').first().innerText()).includes('俏皮白纱'), '列表页加入的是对应作品')
check((await page.locator('.cart-item-price').first().innerText()) === '¥299', '作品项价格 ¥299')
check((await page.locator('.gp-card-add.is-added').count()) === 1, '卡片变为已加入')
check((await page.locator('.gp-lightbox').count()) === 0, '点加入按钮不会误打开详情')
await page.locator('.cart-foot-actions button').first().click()
await page.waitForTimeout(200)
check((await page.locator('.cart-item').count()) === 0, '购物车可清空')
await page.locator('.cart-close').click()
await page.waitForTimeout(200)

// ---------- 8b. 详情页结构：主图 → 文字介绍（299/5 个动作）→ 别的照片 ----------
check((await page.locator('.gp-offer-screen').count()) === 0, '未点击作品时页面没有外露的详情模块')
check((await page.locator('.gp-offer').count()) === 0, '页面底部不再有独立套餐区块')
await page.locator('.gp-card').first().click()
await page.waitForTimeout(350)
check((await page.locator('.gp-detail-hero').count()) === 1, '详情页有一张主图')
check((await page.locator('.gp-offer-intro').count()) === 1, '主图下面有文字介绍区')
const detailOrder = await page.locator('.gp-reader').evaluate((el) => {
  const hero = el.querySelector('.gp-detail-hero').getBoundingClientRect()
  const text = el.querySelector('.gp-offer-intro').getBoundingClientRect()
  const more = el.querySelector('.gp-offer-more').getBoundingClientRect()
  return { heroBottom: hero.bottom, textTop: text.top, textBottom: text.bottom, moreTop: more.top }
})
check(detailOrder.heroBottom <= detailOrder.textTop + 2, '主图在文字介绍之上', JSON.stringify(detailOrder))
check(detailOrder.textBottom <= detailOrder.moreTop + 2, '文字介绍在别的照片之上', JSON.stringify(detailOrder))
check((await page.locator('.gp-offer-price').innerText()).includes('¥299'), '文字介绍价格 ¥299')
check((await page.locator('.gp-offer-price').innerText()).includes('5 个动作'), '文字介绍标注 5 个动作')
check((await page.locator('.gp-offer-intro h4').innerText()).includes('俏皮白纱'), '文字介绍作品名')
check((await page.locator('.gp-offer-intro p').innerText()).includes('299 一套'), '文字介绍含真实套餐文案')
const textBox = await page.locator('.gp-offer-intro').evaluate((el) => Math.round(el.getBoundingClientRect().height))
check(textBox > 150, '文字区有实际高度（未被 flex 压扁）', String(textBox))
check((await page.locator('.gp-offer-photo').count()) >= 3, '往下有多张别的照片', String(await page.locator('.gp-offer-photo').count()))
await page.locator('.gp-reader').evaluate((el) => {
  const text = el.querySelector('.gp-offer-intro')
  el.scrollTo(0, text.offsetTop - 40)
})
await page.waitForTimeout(500)
check(
  await page.locator('.gp-offer-intro').evaluate((el) => {
    const r = el.getBoundingClientRect()
    const p = el.closest('.gp-reader').getBoundingClientRect()
    return r.top < p.bottom && r.bottom > p.top
  }),
  '滚动后文字介绍进入可视区',
)
await page.locator('.gp-reader').evaluate((el) => el.scrollTo(0, el.scrollHeight))
await page.waitForTimeout(600)
check(
  await page.locator('.gp-offer-photo').last().evaluate((el) => {
    const r = el.getBoundingClientRect()
    const p = el.closest('.gp-reader').getBoundingClientRect()
    return r.top < p.bottom && r.bottom > p.top
  }),
  '滚到底最后一张别的照片可见',
)
check((await page.locator('.gp-offer-screen').count()) === 1, '详情模块只在点击后的弹层里')
check((await page.locator('.gp-offer-price').innerText()).includes('¥299'), '详情页价格条 ¥299')
check((await page.locator('.gp-offer-price').innerText()).includes('5 个动作'), '详情页标注 5 个动作')
check((await page.locator('.gp-offer-intro p').innerText()).includes('5 个动作'), '主图下文字介绍写明 5 个动作')
check((await page.locator('.gp-offer-steps span').count()) === 2, '两步骤说明')
check((await page.locator('.gp-offer-tag').innerText()).includes('特惠购'), '特惠购标签')
check((await page.locator('.gp-offer-welfare h3').innerText()).includes('曜境光影'), '品牌套餐标题')
check((await page.locator('.gp-offer-item').count()) === 2, '两条套餐内容')
check((await page.locator('.gp-offer-photo').count()) >= 3, '详情页再往下有多张别的照片', String(await page.locator('.gp-offer-photo').count()))
await page.locator('.gp-offer-hero img').scrollIntoViewIfNeeded()
await page.waitForTimeout(800)
check(
  await page.locator('.gp-offer-hero img').evaluate((el) => el.complete && el.naturalWidth > 0),
  '详情页主图加载完成',
)
await page.locator('.gp-offer-item button').first().click()
check((await page.locator('.gp-offer-item button').first().innerText()).includes('已选'), '套餐内容可选定')
await page.getByRole('button', { name: '收藏' }).click()
check((await page.locator('.gp-offer-icon.is-on').count()) === 1, '收藏可切换')
check((await page.locator('.gp-offer-deposit').innerText()).includes('加入购物车'), '详情页有加入购物车按钮')
await page.locator('.gp-offer-deposit').click()
await page.waitForTimeout(300)
check(await page.locator('.cart-drawer').isVisible(), '详情页加入后打开购物车')
check((await page.locator('.cart-item b').first().innerText()).includes('俏皮白纱'), '购物车项为当前作品')
check((await page.locator('.cart-item-price').first().innerText()) === '¥299', '购物车项价格 ¥299')
check((await page.locator('.nav-cart .cart-badge').innerText()) === '1', '导航角标同步')
await page.locator('.cart-close').click()
await page.waitForTimeout(250)
check((await page.locator('.gp-offer-hint').innerText()).includes('299'), '加入购物车有价格反馈')
check((await page.locator('.gp-offer-deposit').innerText()).includes('已加入'), '详情页按钮变为已加入')
await page.locator('.gp-offer-chat').click()
check((await page.locator('.gp-offer-hint').innerText()).includes('咨询'), '在线咨询按钮有反馈')
check((await page.locator('.gp-offer-hero img').getAttribute('src')).includes('gallery-01'), '详情主图随所点作品变化')
await page.locator('.gp-offer-back').click()
await page.waitForTimeout(250)
check((await page.locator('.gp-lightbox').count()) === 0, '详情页返回按钮可关闭弹层')
check((await page.locator('.gp-offer-screen').count()) === 0, '关闭后详情模块不留在页面上')

await page.goto(base + '#/films', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1000)
const fw = await page.locator('.film-watermark').count()
check(fw === 6, '6 个视频样片均带品牌水印', String(fw))
check(
  await page.locator('.film-watermark').first().innerText().then((t) => t.includes('ORILUX')),
  '视频水印文案正确',
)

console.log('---')
check(errors.length === 0, '无 JS / HTTP 错误', errors.join(' | ') || 'clean')
await browser.close()
