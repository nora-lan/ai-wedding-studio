import { chromium } from 'playwright-core'

const outDir = 'C:/Users/Honor/WorkBuddy/2026-12-15-15-32-16'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await desktop.goto('http://localhost:5173/#/styles/men', { waitUntil: 'domcontentloaded' })
await desktop.waitForTimeout(1800)
console.log('title:', await desktop.locator('.styles-hero h1').innerText())
console.log('active audience:', await desktop.locator('.audience-tab.is-active .audience-cn').innerText())
console.log('stats:', (await desktop.locator('.styles-stats').innerText()).replace(/\n/g, ' | '))
console.log('all cards:', await desktop.locator('.dress-card').count())
console.log('categories:', await desktop.locator('.filter-tab').count())
const broken = await desktop.locator('.dress-card img').evaluateAll((imgs) =>
  imgs.filter((img) => !img.complete || img.naturalWidth === 0).length,
)
console.log('broken images:', broken)
await desktop.screenshot({ path: `${outDir}/grooms-desktop.png`, fullPage: false })

await desktop.getByRole('tab', { name: /中式 · 仪典/ }).click()
await desktop.waitForTimeout(450)
console.log('chinese cards:', await desktop.locator('.dress-card').count())
await desktop.screenshot({ path: `${outDir}/grooms-filter.png` })

await desktop.getByRole('tab', { name: /全部款式/ }).click()
await desktop.waitForTimeout(300)
await desktop.locator('.dress-card').first().click()
await desktop.waitForTimeout(400)
console.log('lightbox:', await desktop.locator('.lightbox').isVisible(), await desktop.locator('.lightbox-figure h3').innerText())
console.log('counter:', await desktop.locator('.lightbox-no').innerText())
await desktop.screenshot({ path: `${outDir}/grooms-lightbox.png` })
await desktop.keyboard.press('ArrowRight')
console.log('after arrow:', await desktop.locator('.lightbox-figure h3').innerText())
await desktop.keyboard.press('Escape')
console.log('lightbox closed:', (await desktop.locator('.lightbox').count()) === 0)

// 切回女士
await desktop.locator('.audience-tab').first().click()
await desktop.waitForTimeout(700)
console.log('hash after switch:', await desktop.evaluate(() => window.location.hash))
console.log('women cards:', await desktop.locator('.dress-card').count())
console.log('women active tab:', await desktop.locator('.audience-tab.is-active .audience-cn').innerText())

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await mobile.goto('http://localhost:5173/#/styles/men', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(1600)
await mobile.screenshot({ path: `${outDir}/grooms-mobile.png` })
console.log('mobile cols:', await mobile.locator('.dress-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns))
await mobile.getByRole('tab', { name: /酒红 · 彩色/ }).click()
await mobile.waitForTimeout(400)
console.log('mobile color cards:', await mobile.locator('.dress-card').count())

await browser.close()
