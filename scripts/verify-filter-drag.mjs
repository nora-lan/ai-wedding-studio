import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

const metrics = (page) =>
  page.locator('.filter-bar').evaluate((el) => ({
    scrollLeft: Math.round(el.scrollLeft),
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    cursor: getComputedStyle(el).cursor,
  }))

// 窄视口，模拟右侧预览面板
const page = await browser.newPage({ viewport: { width: 560, height: 800 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://localhost:5173/#/styles/women', { waitUntil: 'domcontentloaded' })
// 常态下窄面板会换行展示全部分类；这里强制不换行，回归验证溢出时的拖拽与箭头
await page.addStyleTag({ content: '.filter-bar { flex-wrap: nowrap !important; overflow-x: auto !important; cursor: grab !important; }' })
await page.evaluate(() => window.dispatchEvent(new Event('resize')))
await page.waitForTimeout(1300)
console.log('initial:', await metrics(page))
console.log('active tab:', await page.locator('.filter-tab.is-active span').innerText())

const box = await page.locator('.filter-bar').boundingBox()
const y = box.y + box.height / 2 - 10
await page.mouse.move(box.x + Math.min(300, box.width - 60), y)
await page.mouse.down()
await page.mouse.move(box.x + Math.min(220, box.width - 100), y, { steps: 8 })
await page.mouse.move(box.x + 60, y, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(300)
console.log('after drag:', await metrics(page))
console.log('active after drag (should stay 全部款式):', await page.locator('.filter-tab.is-active span').innerText())
console.log('cards after drag (should stay 27):', await page.locator('.dress-card').count())

await page.getByRole('button', { name: '向左浏览分类' }).click()
await page.waitForTimeout(700)
console.log('after left arrow:', await metrics(page))
await page.getByRole('button', { name: '向右浏览分类' }).click()
await page.waitForTimeout(700)
console.log('after right arrow:', await metrics(page))

// 点击右侧被裁切的分类，应筛选并自动滚入可视区
await page.getByRole('tab', { name: /缎面 · 极简/ }).click()
await page.waitForTimeout(900)
console.log('satin cards:', await page.locator('.dress-card').count())
const visibility = await page.locator('.filter-tab.is-active').evaluate((el) => {
  const bar = el.closest('.filter-bar').getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { left: Math.round(r.left - bar.left), right: Math.round(r.right - bar.right) }
})
console.log('active tab position inside bar:', visibility, '| after click:', await metrics(page))

// 男士页同样验证
await page.goto('http://localhost:5173/#/styles/men', { waitUntil: 'domcontentloaded' })
await page.addStyleTag({ content: '.filter-bar { flex-wrap: nowrap !important; overflow-x: auto !important; cursor: grab !important; }' })
await page.evaluate(() => window.dispatchEvent(new Event('resize')))
await page.waitForTimeout(1100)
const b2 = await page.locator('.filter-bar').boundingBox()
await page.mouse.move(b2.x + Math.min(300, b2.width - 60), b2.y + 20)
await page.mouse.down()
await page.mouse.move(b2.x + 60, b2.y + 20, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(250)
console.log('men after drag:', await metrics(page))
console.log('men cards (should stay 32):', await page.locator('.dress-card').count())

// 移动端：原生横滑可用
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await mobile.goto('http://localhost:5173/#/styles/women', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(1100)
console.log('mobile:', await metrics(mobile), '| arrows hidden:', await mobile.locator('.filter-arrows').isVisible())
await mobile.locator('.filter-bar').evaluate((el) => el.scrollBy({ left: 200 }))
await mobile.waitForTimeout(200)
console.log('mobile after native scroll:', await metrics(mobile))
console.log('page errors:', errors.length ? errors.join(' | ') : 'none')

await browser.close()
