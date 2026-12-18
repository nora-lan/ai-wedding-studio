import { chromium } from 'playwright-core'

const outDir = 'C:/Users/Honor/WorkBuddy/2026-12-15-15-32-16'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

// Desktop
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await desktop.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
await desktop.waitForTimeout(2200)
await desktop.screenshot({ path: `${outDir}/desktop-final.png` })
await desktop.locator('#portfolio').scrollIntoViewIfNeeded()
await desktop.waitForTimeout(700)
await desktop.screenshot({ path: `${outDir}/portfolio-final.png` })

const track = desktop.locator('.carousel')
const before = await track.evaluate((el) => el.scrollLeft)
const box = await track.boundingBox()
await desktop.mouse.move(box.x + box.width - 90, box.y + box.height / 2)
await desktop.mouse.down()
await desktop.mouse.move(box.x + 90, box.y + box.height / 2, { steps: 14 })
await desktop.mouse.up()
await desktop.waitForTimeout(500)
const after = await track.evaluate((el) => el.scrollLeft)
console.log(`drag scrollLeft: ${before} -> ${after}`)

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await mobile.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
await mobile.waitForTimeout(2200)
await mobile.screenshot({ path: `${outDir}/mobile-final.png` })
await mobile.locator('.menu-toggle').click()
await mobile.waitForTimeout(500)
await mobile.screenshot({ path: `${outDir}/mobile-menu-final.png` })
const menuVisible = await mobile.locator('.mobile-menu a').first().isVisible()
console.log(`mobile menu visible after click: ${menuVisible}`)

await browser.close()
