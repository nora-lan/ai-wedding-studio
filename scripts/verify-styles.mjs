import { chromium } from 'playwright-core'

const outDir = 'C:/Users/Honor/WorkBuddy/2026-12-15-15-32-16'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await desktop.goto('http://localhost:5173/#/styles', { waitUntil: 'domcontentloaded' })
await desktop.waitForTimeout(2000)
console.log('title:', await desktop.locator('.styles-hero h1').innerText())
console.log('all cards:', await desktop.locator('.dress-card').count())
await desktop.screenshot({ path: `${outDir}/styles-desktop.png` })

await desktop.getByRole('tab', { name: /秀禾/ }).click()
await desktop.waitForTimeout(500)
console.log('xiuhe cards:', await desktop.locator('.dress-card').count())
await desktop.screenshot({ path: `${outDir}/styles-filter.png` })

// 卡片右下角有「加入购物车」浮层，点左上角避开重叠
await desktop.locator('.dress-card').first().click({ position: { x: 40, y: 40 } })
await desktop.waitForTimeout(500)
console.log('lightbox visible:', await desktop.locator('.lightbox').isVisible())
console.log('lightbox caption:', await desktop.locator('.lightbox-figure h3').innerText())
await desktop.screenshot({ path: `${outDir}/styles-lightbox.png` })
await desktop.keyboard.press('ArrowRight')
console.log('after arrow:', await desktop.locator('.lightbox-figure h3').innerText())
await desktop.keyboard.press('Escape')
console.log('lightbox closed:', (await desktop.locator('.lightbox').count()) === 0)

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await mobile.goto('http://localhost:5173/#/styles', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(2000)
await mobile.screenshot({ path: `${outDir}/styles-mobile.png` })
await mobile.getByRole('tab', { name: /鱼尾/ }).click()
await mobile.waitForTimeout(400)
console.log('mobile mermaid cards:', await mobile.locator('.dress-card').count())

await browser.close()
