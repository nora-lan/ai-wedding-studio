import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

const overlap = (a, b) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  return w > 1 && h > 1 ? Math.round(w * h) : 0
}

async function inspect(width, hash = '#/styles/women') {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`http://localhost:5173/${hash}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(900)
  const data = await page.evaluate(() => {
    const bar = document.querySelector('.filter-bar')
    const arrows = document.querySelector('.filter-arrows')
    const tabs = [...document.querySelectorAll('.filter-tab')]
    const r = (el) => {
      const x = el.getBoundingClientRect()
      return { left: x.left, right: x.right, top: x.top, bottom: x.bottom, width: x.width, height: x.height }
    }
    return {
      tabs: tabs.map((t) => ({ text: t.innerText.replace(/\n/g, ' '), ...r(t) })),
      arrows: arrows ? r(arrows) : null,
      bar: { ...r(bar), scrollWidth: bar.scrollWidth, clientWidth: bar.clientWidth },
      hint: !!document.querySelector('.filter-hint'),
      wrap: getComputedStyle(bar).flexWrap,
      viewport: window.innerWidth,
    }
  })
  const label = hash.includes('/men') ? 'men' : 'women'
  const clipped = data.tabs.filter((t) => t.left < -1 || t.right > data.viewport + 1)
  const visiblePart = (t) => ({
    left: Math.max(t.left, data.bar.left),
    right: Math.min(t.right, data.bar.right),
    top: t.top,
    bottom: t.bottom,
  })
  const covered = data.arrows
    ? data.tabs.filter((t) => overlap(visiblePart(t), data.arrows) > 0).map((t) => t.text)
    : []
  const arrowsOutsideBar = data.arrows ? data.arrows.left >= data.bar.right - 1 : true
  console.log(
    `${width}px ${label} | wrap=${data.wrap} | arrows=${!!data.arrows} hint=${data.hint}` +
    ` | bar ${data.bar.scrollWidth}/${data.bar.clientWidth} | tabs=${data.tabs.length}` +
    ` | clipped=${clipped.length} | visibleTabsCovered=${covered.length ? covered.join(',') : 'none'}` +
    ` | arrowsOutsideBar=${arrowsOutsideBar} | errors=${errors.length}`,
  )
  await page.close()
  return { clipped: clipped.length, covered: covered.length, errors: errors.length }
}

for (const width of [1440, 900, 700, 600, 560, 480, 390]) {
  await inspect(width)
  await inspect(width, '#/styles/men')
}

// 600px 下拖拽与点击仍生效
const page = await browser.newPage({ viewport: { width: 600, height: 900 } })
await page.goto('http://localhost:5173/#/styles/women', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(900)
const box = await page.locator('.filter-bar').boundingBox()
await page.mouse.move(box.x + 400, box.y + 18)
await page.mouse.down()
await page.mouse.move(box.x + 180, box.y + 18, { steps: 10 })
await page.mouse.up()
await page.waitForTimeout(250)
console.log('drag scrollLeft:', await page.locator('.filter-bar').evaluate((el) => el.scrollLeft))
await page.getByRole('tab', { name: /彩纱 · 梦幻/ }).click()
await page.waitForTimeout(700)
console.log('color cards after click:', await page.locator('.dress-card').count())

await browser.close()
