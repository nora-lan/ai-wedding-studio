import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox'],
})

const state = async (frame, tag) => {
  const hash = await frame.evaluate(() => location.hash)
  const h1 = (await frame.locator('h1').first().innerText()).replace(/\n/g, ' ')
  const cards = await frame.locator('.dress-card').count()
  const src = await frame.locator('.dress-card img').first().getAttribute('src').catch(() => '-')
  console.log(`${tag} | hash=${hash} | h1=${h1} | cards=${cards} | first=${src}`)
}

async function runCase(label, { iframe = false, blockHistory = false }) {
  console.log(`\n=== ${label} ===`)
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  if (blockHistory) {
    await context.addInitScript(() => {
      // 模拟预览面板/沙箱 iframe 禁止修改地址
      window.history.replaceState = () => { throw new Error('sandbox: replaceState blocked') }
    })
  }
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  let frame = page

  if (iframe) {
    await page.setContent(
      '<body style="margin:0"><iframe src="http://localhost:5173/#home" style="width:100vw;height:100vh;border:0"></iframe></body>',
    )
    await page.waitForTimeout(1800)
    frame = page.frameLocator('iframe').locator('body')
  } else {
    await page.goto('http://localhost:5173/#home', { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1200)
  }

  await state(frame, 'home')
  await frame.locator('.nav-right a').filter({ hasText: '男士礼服' }).click()
  await page.waitForTimeout(600)
  await state(frame, 'click 男士礼服')
  await frame.locator('.nav-left a').filter({ hasText: 'Home' }).click()
  await page.waitForTimeout(600)
  await frame.locator('.hero-actions a').filter({ hasText: '选择婚纱款式' }).click()
  await page.waitForTimeout(600)
  await state(frame, 'click 选择婚纱款式')
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none')
  await context.close()
}

await runCase('桌面直开', {})
await runCase('iframe 内点击', { iframe: true })
await runCase('iframe + 禁止改地址', { iframe: true, blockHistory: true })

await browser.close()
