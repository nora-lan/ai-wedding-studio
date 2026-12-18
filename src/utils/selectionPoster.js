import { calculateCartPricing } from '../data/packages.js'
import { getFilmPosterByCartItem } from '../data/filmPricing.js'

const KIND_LABELS = {
  film: '婚礼电影',
  set: '作品套系',
  style: '高定礼服',
  package: '全包套餐',
}

const ADVISOR_INFO = {
  name: '曜境科技 · 小田',
  role: '专属婚纱与影像定制顾问',
  phone: '16663091688',
  phoneFormatted: '166 6309 1688',
  qrSrc: '/images/advisor-wechat-qr.png',
  cardSrc: '/images/advisor-wechat-card.jpg',
}

export { ADVISOR_INFO, KIND_LABELS }

function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 4) {
  const raw = String(text || '').trim()
  if (!raw) return []
  const chars = Array.from(raw)
  const lines = []
  let current = ''

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]
    const next = current + ch
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current)
      current = ch
      if (lines.length >= maxLines) {
        const last = lines[maxLines - 1]
        lines[maxLines - 1] = `${last.slice(0, Math.max(1, last.length - 1))}…`
        return lines
      }
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

function drawCoverImage(ctx, img, x, y, w, h, radius = 12) {
  ctx.save()
  drawRoundedRect(ctx, x, y, w, h, radius)
  ctx.clip()
  const imgRatio = img.width / Math.max(1, img.height)
  const boxRatio = w / Math.max(1, h)
  let drawW = w
  let drawH = h
  let drawX = x
  let drawY = y
  if (imgRatio > boxRatio) {
    drawH = h
    drawW = h * imgRatio
    drawX = x - (drawW - w) / 2
  } else {
    drawW = w
    drawH = w / imgRatio
    drawY = y - (drawH - h) / 2
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH)
  ctx.restore()
}

function formatMoney(amount) {
  return `¥${Number(amount || 0).toLocaleString('zh-CN')}`
}

/**
 * 纯前端 Canvas 渲染 ORILUX 黑金高定「专属定制甄选确认单」高清长图（960px 宽）
 * 清晰展示用户所选的全部产品名称、套餐规格、数量、金额总计，以及顾问「曜境科技 小田」二维码与联系方式
 */
export async function generateSelectionPoster({
  items = [],
  orderNo = 'ORX-2026',
  createdAt = '',
  customer = {},
  comboSections = [],
}) {
  const W = 960
  const PAD = 52
  const CONTENT_W = W - PAD * 2

  const measureCanvas = document.createElement('canvas')
  const mctx = measureCanvas.getContext('2d')

  const serifFont = '"Cormorant Garamond", "Noto Serif SC", "Songti SC", Georgia, serif'
  const sansFont = '"PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif'

  // 0. 预计算各婚纱商品的动作/背景搭配区（仅当存在搭配时显示）
  const sections = Array.isArray(comboSections)
    ? comboSections.filter(
        (s) => s && Array.isArray(s.combos) && s.combos.some((c) => c && (c.action || c.backdrop)),
      )
    : []
  const comboRowH = 40
  const sectionHeadH = 30
  const comboBoxH =
    sections.length > 0
      ? 58 +
        sections.reduce(
          (sum, s) => sum + sectionHeadH + s.combos.length * comboRowH + 10,
          0,
        ) +
        12
      : 0

  // 1. 预计算客户备注信息行
  const metaPairs = []
  if (customer.name?.trim()) metaPairs.push(['新人称呼', customer.name.trim()])
  if (customer.date?.trim()) metaPairs.push(['预计婚期', customer.date.trim()])
  if (customer.note?.trim()) metaPairs.push(['定制备注', customer.note.trim()])

  let customerBoxH = 0
  const wrappedCustomerRows = []
  if (metaPairs.length > 0) {
    mctx.font = `400 20px ${sansFont}`
    metaPairs.forEach(([label, val]) => {
      const lines = wrapTextLines(mctx, val, CONTENT_W - 156, 3)
      wrappedCustomerRows.push({ label, lines })
    })
    const totalLines = wrappedCustomerRows.reduce((acc, r) => acc + Math.max(1, r.lines.length), 0)
    customerBoxH = 38 + totalLines * 30 + (wrappedCustomerRows.length - 1) * 8
  }

  // 2. 预计算每件已选产品卡片高度，确保长名称与套餐权益明细完整不截断
  const TITLE_MAX_W = CONTENT_W - 138 - 178
  const SUB_MAX_W = CONTENT_W - 138 - 178

  const preparedItems = items.map((item, idx) => {
    mctx.font = `600 25px ${sansFont}`
    const titleLines = wrapTextLines(mctx, item.name || '高定甄选作品', TITLE_MAX_W, 2)
    mctx.font = `400 18.5px ${sansFont}`
    const subLines = wrapTextLines(mctx, item.subtitle || '一价全包高定交付', SUB_MAX_W, 3)

    const textBlockH = 34 + titleLines.length * 33 + 8 + subLines.length * 26
    const cardH = Math.max(146, textBlockH + 38)
    return {
      ...item,
      indexLabel: String(idx + 1).padStart(2, '0'),
      kindLabel: KIND_LABELS[item.kind] || '高定甄选',
      titleLines,
      subLines,
      cardH,
    }
  })

  const headerH = 214
  const sectionTitleH = 48
  const itemsTotalH =
    preparedItems.reduce((sum, it) => sum + it.cardH, 0) +
    Math.max(0, preparedItems.length - 1) * 16
  const summaryBoxH = 132
  const advisorBoxH = 224
  const bottomNoteH = 58

  const totalH =
    headerH +
    (customerBoxH > 0 ? customerBoxH + 22 : 0) +
    (comboBoxH > 0 ? comboBoxH + 22 : 0) +
    sectionTitleH +
    itemsTotalH +
    26 +
    summaryBoxH +
    24 +
    advisorBoxH +
    bottomNoteH

  // 并行预加载产品缩略图与顾问真实微信二维码
  const [qrImg, ...thumbImgs] = await Promise.all([
    loadImageSafe(ADVISOR_INFO.qrSrc),
    ...preparedItems.map((it) => loadImageSafe(it.image || getFilmPosterByCartItem(it))),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = totalH
  const ctx = canvas.getContext('2d')

  // 背景：暗曜黑金渐变底色 + 顶部暖金柔和光晕
  const bgGrad = ctx.createLinearGradient(0, 0, 0, totalH)
  bgGrad.addColorStop(0, '#17120e')
  bgGrad.addColorStop(0.45, '#110d0a')
  bgGrad.addColorStop(1, '#0c0907')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, W, totalH)

  const radialGlow = ctx.createRadialGradient(W * 0.82, 90, 20, W * 0.82, 90, 460)
  radialGlow.addColorStop(0, 'rgba(230, 195, 157, 0.19)')
  radialGlow.addColorStop(1, 'rgba(230, 195, 157, 0)')
  ctx.fillStyle = radialGlow
  ctx.fillRect(0, 0, W, 540)

  // 外层高定双金线画框
  drawRoundedRect(ctx, 18, 18, W - 36, totalH - 36, 26)
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.42)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  drawRoundedRect(ctx, 28, 28, W - 56, totalH - 56, 20)
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.14)'
  ctx.lineWidth = 1
  ctx.stroke()

  // 顶部品牌抬头
  let cursorY = 64
  ctx.fillStyle = '#e6c39d'
  ctx.font = `600 15px ${sansFont}`
  ctx.fillText('✦  ORILUX HAUTE COUTURE · AI WEDDING STUDIO', PAD, cursorY)

  cursorY += 48
  ctx.fillStyle = '#ffffff'
  ctx.font = `600 40px ${sansFont}`
  ctx.fillText('曜境光影 · 专属定制甄选单', PAD, cursorY)

  // 右上角单号徽章
  const badgeText = `清单编号 ${orderNo}`
  ctx.font = `600 16px ${sansFont}`
  const badgeW = ctx.measureText(badgeText).width + 32
  drawRoundedRect(ctx, W - PAD - badgeW, 56, badgeW, 36, 18)
  ctx.fillStyle = 'rgba(230, 195, 157, 0.14)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.38)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#f4dab9'
  ctx.fillText(badgeText, W - PAD - badgeW + 16, 80)

  cursorY += 32
  ctx.fillStyle = 'rgba(248, 242, 233, 0.68)'
  ctx.font = `400 18px ${sansFont}`
  ctx.fillText('请将此甄选单图片发送至婚纱顾问微信，为您一对一确认档期与定制方案', PAD, cursorY)

  if (createdAt) {
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(230, 195, 157, 0.72)'
    ctx.font = `400 16px ${sansFont}`
    ctx.fillText(`生成时间：${createdAt}`, W - PAD, cursorY)
    ctx.textAlign = 'left'
  }

  // 分割金线
  cursorY += 28
  ctx.beginPath()
  ctx.moveTo(PAD, cursorY)
  ctx.lineTo(W - PAD, cursorY)
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.2)'
  ctx.lineWidth = 1
  ctx.stroke()

  cursorY = headerH

  // 可选新人定制备注栏
  if (customerBoxH > 0) {
    drawRoundedRect(ctx, PAD, cursorY, CONTENT_W, customerBoxH, 16)
    ctx.fillStyle = 'rgba(230, 195, 157, 0.07)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(230, 195, 157, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()

    let rowY = cursorY + 32
    wrappedCustomerRows.forEach((row) => {
      ctx.fillStyle = '#e6c39d'
      ctx.font = `600 18.5px ${sansFont}`
      ctx.fillText(`${row.label}：`, PAD + 22, rowY)

      ctx.fillStyle = '#f7f1e7'
      ctx.font = `400 19.5px ${sansFont}`
      row.lines.forEach((line, lIdx) => {
        ctx.fillText(line, PAD + 122, rowY + lIdx * 30)
      })
      rowY += Math.max(1, row.lines.length) * 30 + 8
    })

    cursorY += customerBoxH + 22
  }

  // 5 套造型动作/背景搭配栏
  if (comboBoxH > 0) {
    drawRoundedRect(ctx, PAD, cursorY, CONTENT_W, comboBoxH, 16)
    ctx.fillStyle = 'rgba(230, 195, 157, 0.05)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(230, 195, 157, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.fillStyle = '#e6c39d'
    ctx.font = `600 19px ${sansFont}`
    ctx.fillText('各款婚纱动作 / 背景搭配 · 每套可选不同组合', PAD + 22, cursorY + 34)
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(248, 242, 233, 0.5)'
    ctx.font = `400 15px ${sansFont}`
    ctx.fillText('MIX & MATCH', W - PAD - 22, cursorY + 34)
    ctx.textAlign = 'left'

    let secY = cursorY + 58
    sections.forEach((section) => {
      // 商品名小标题
      ctx.fillStyle = '#f4dab9'
      ctx.font = `600 16px ${sansFont}`
      const nameLines = wrapTextLines(ctx, section.name, CONTENT_W - 44, 1)
      ctx.fillText(`◆ ${nameLines[0] || '高定婚纱'}`, PAD + 22, secY + 14)
      secY += sectionHeadH

      section.combos.forEach((row, idx) => {
        const rowY = secY + idx * comboRowH
        const badge = String(idx + 1).padStart(2, '0')
        drawRoundedRect(ctx, PAD + 30, rowY - 2, 30, 27, 8)
        ctx.fillStyle = 'rgba(230, 195, 157, 0.16)'
        ctx.fill()
        ctx.fillStyle = '#f4dab9'
        ctx.font = `600 14px ${sansFont}`
        ctx.textAlign = 'center'
        ctx.fillText(badge, PAD + 45, rowY + 16)
        ctx.textAlign = 'left'

        ctx.fillStyle = '#f7f1e7'
        ctx.font = `500 17px ${sansFont}`
        ctx.fillText(`动作：${row.action || '自选动作'}`, PAD + 74, rowY + 17)
        ctx.fillStyle = 'rgba(230, 195, 157, 0.62)'
        ctx.fillText('＋', PAD + 350, rowY + 17)
        ctx.fillStyle = '#f7f1e7'
        ctx.fillText(`背景：${row.backdrop || '自选背景'}`, PAD + 390, rowY + 17)
      })
      secY += section.combos.length * comboRowH + 10
    })

    cursorY += comboBoxH + 22
  }

  // 已选产品列表标题栏
  const { setCount: totalSetCount, total: totalAmount } = calculateCartPricing(items)

  ctx.fillStyle = '#f4dab9'
  ctx.font = `600 20px ${sansFont}`
  ctx.fillText(
    `已选定制产品明细（${totalSetCount} 套 · ${totalSetCount * 10} 张照片 · ${totalSetCount * 3} 张精修）`,
    PAD,
    cursorY + 26,
  )

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(248, 242, 233, 0.56)'
  ctx.font = `400 16px ${sansFont}`
  ctx.fillText('SELECTED PRODUCTS & SPECIFICATIONS', W - PAD, cursorY + 26)
  ctx.textAlign = 'left'

  cursorY += sectionTitleH

  // 逐张绘制所选产品卡片
  preparedItems.forEach((item, idx) => {
    const cardY = cursorY
    drawRoundedRect(ctx, PAD, cardY, CONTENT_W, item.cardH, 18)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(230, 195, 157, 0.24)'
    ctx.lineWidth = 1
    ctx.stroke()

    // 左侧缩略图或高定徽章框
    const thumbX = PAD + 18
    const thumbW = 98
    const thumbH = item.cardH - 32
    const thumbY = cardY + 16
    const thumbImg = thumbImgs[idx]

    if (thumbImg) {
      drawCoverImage(ctx, thumbImg, thumbX, thumbY, thumbW, thumbH, 12)
      drawRoundedRect(ctx, thumbX, thumbY, thumbW, thumbH, 12)
      ctx.strokeStyle = 'rgba(230, 195, 157, 0.3)'
      ctx.lineWidth = 1
      ctx.stroke()
    } else {
      drawRoundedRect(ctx, thumbX, thumbY, thumbW, thumbH, 12)
      const tileGrad = ctx.createLinearGradient(thumbX, thumbY, thumbX + thumbW, thumbY + thumbH)
      tileGrad.addColorStop(0, '#291f18')
      tileGrad.addColorStop(1, '#140f0c')
      ctx.fillStyle = tileGrad
      ctx.fill()
      ctx.strokeStyle = 'rgba(230, 195, 157, 0.34)'
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.textAlign = 'center'
      ctx.fillStyle = '#f4dab9'
      ctx.font = `600 26px ${sansFont}`
      ctx.fillText(item.kind === 'film' ? '▶' : '✦', thumbX + thumbW / 2, thumbY + thumbH / 2 - 2)
      ctx.font = `600 12px ${sansFont}`
      ctx.fillStyle = 'rgba(230, 195, 157, 0.78)'
      ctx.fillText(item.kind === 'film' ? 'AI FILM' : 'COUTURE', thumbX + thumbW / 2, thumbY + thumbH / 2 + 22)
      ctx.textAlign = 'left'
    }

    // 中部文字信息
    const textX = PAD + 136
    let textY = cardY + 34

    // 序号 + 品类胶囊
    const pillText = `${item.indexLabel} · ${item.kindLabel}`
    ctx.font = `600 14.5px ${sansFont}`
    const pillW = ctx.measureText(pillText).width + 22
    drawRoundedRect(ctx, textX, textY - 18, pillW, 25, 12.5)
    ctx.fillStyle = 'rgba(230, 195, 157, 0.14)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(230, 195, 157, 0.3)'
    ctx.stroke()
    ctx.fillStyle = '#f4dab9'
    ctx.fillText(pillText, textX + 11, textY - 1)

    textY += 32
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 25px ${sansFont}`
    item.titleLines.forEach((line) => {
      ctx.fillText(line, textX, textY)
      textY += 33
    })

    textY += 3
    ctx.fillStyle = 'rgba(248, 242, 233, 0.7)'
    ctx.font = `400 18.5px ${sansFont}`
    item.subLines.forEach((line) => {
      ctx.fillText(line, textX, textY)
      textY += 26
    })

    // 右侧价格与数量
    const rightX = W - PAD - 22
    ctx.textAlign = 'right'
    ctx.fillStyle = '#f4dab9'
    ctx.font = `600 32px ${serifFont}`
    ctx.fillText(formatMoney(item.price * (item.qty || 1)), rightX, cardY + 54)

    ctx.fillStyle = 'rgba(248, 242, 233, 0.78)'
    ctx.font = `500 17px ${sansFont}`
    ctx.fillText(
      item.qty > 1 ? `单价 ${formatMoney(item.price)} × ${item.qty}` : '数量 × 1',
      rightX,
      cardY + 86,
    )
    ctx.textAlign = 'left'

    cursorY += item.cardH + 16
  })

  cursorY += 10

  // 汇总金额横幅
  drawRoundedRect(ctx, PAD, cursorY, CONTENT_W, summaryBoxH, 20)
  const sumGrad = ctx.createLinearGradient(PAD, cursorY, W - PAD, cursorY + summaryBoxH)
  sumGrad.addColorStop(0, '#241b15')
  sumGrad.addColorStop(1, '#17110d')
  ctx.fillStyle = sumGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(244, 218, 185, 0.48)'
  ctx.lineWidth = 1.4
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = `600 24px ${sansFont}`
  ctx.fillText(
    `甄选清单参考总计（${totalSetCount} 套 · ${totalSetCount * 10} 张照片 · ${totalSetCount * 3} 张精修）`,
    PAD + 26,
    cursorY + 54,
  )

  ctx.fillStyle = 'rgba(248, 242, 233, 0.7)'
  ctx.font = `400 17.5px ${sansFont}`
  ctx.fillText('✦ 每套可选不同动作与背景 · 一价全包无隐形二次消费', PAD + 26, cursorY + 92)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#f4dab9'
  ctx.font = `700 48px ${serifFont}`
  ctx.fillText(formatMoney(totalAmount), W - PAD - 26, cursorY + 82)
  ctx.textAlign = 'left'

  cursorY += summaryBoxH + 24

  // 底部婚纱顾问名片框（含真实微信二维码 + 16663091688）
  drawRoundedRect(ctx, PAD, cursorY, CONTENT_W, advisorBoxH, 20)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.32)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  const advX = PAD + 28
  ctx.fillStyle = '#e6c39d'
  ctx.font = `600 15px ${sansFont}`
  ctx.fillText('OFFICIAL BRIDAL ADVISOR · 官方婚纱定制顾问', advX, cursorY + 42)

  ctx.fillStyle = '#ffffff'
  ctx.font = `600 32px ${sansFont}`
  ctx.fillText(ADVISOR_INFO.name, advX, cursorY + 86)

  // 电话/微信同号高亮条
  drawRoundedRect(ctx, advX, cursorY + 106, 470, 46, 12)
  ctx.fillStyle = 'rgba(230, 195, 157, 0.13)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(230, 195, 157, 0.34)'
  ctx.stroke()

  ctx.fillStyle = '#f4dab9'
  ctx.font = `600 21px ${sansFont}`
  ctx.fillText(`电话 / 微信同号：${ADVISOR_INFO.phoneFormatted}`, advX + 16, cursorY + 136)

  ctx.fillStyle = 'rgba(248, 242, 233, 0.72)'
  ctx.font = `400 17.5px ${sansFont}`
  ctx.fillText('扫码或搜索手机号添加顾问微信，发送本图即可一对一沟通排期与定制', advX, cursorY + 188)

  // 右侧顾问真实微信二维码白底方框（保持二维码标准白边以确保 100% 微信秒扫识别）
  const qrBoxSize = 160
  const qrBoxX = W - PAD - qrBoxSize - 26
  const qrBoxY = cursorY + 22
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 16)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  if (qrImg) {
    ctx.drawImage(qrImg, qrBoxX + 8, qrBoxY + 8, qrBoxSize - 16, qrBoxSize - 16)
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#f4dab9'
  ctx.font = `600 14.5px ${sansFont}`
  ctx.fillText('微信扫码添加顾问', qrBoxX + qrBoxSize / 2, qrBoxY + qrBoxSize + 24)
  ctx.textAlign = 'left'

  cursorY += advisorBoxH

  // 底栏品牌注脚
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(248, 242, 233, 0.42)'
  ctx.font = `500 14px ${sansFont}`
  ctx.fillText('ORILUX AI WEDDING STUDIO · 曜境光影高定影像馆', W / 2, cursorY + 34)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}

export function buildSelectionCopyText({
  items = [],
  orderNo = '',
  customer = {},
  comboSections = [],
}) {
  const { setCount, total: totalAmount, photoCount, retouchCount, freePhotoQty, giftDiscount } =
    calculateCartPricing(items)
  const sections = Array.isArray(comboSections)
    ? comboSections.filter(
        (s) => s && Array.isArray(s.combos) && s.combos.some((c) => c && (c.action || c.backdrop)),
      )
    : []
  const lines = [
    `【曜境光影 ORILUX · 专属定制甄选单】`,
    orderNo ? `清单编号：${orderNo}` : null,
    customer.name?.trim() ? `新人称呼：${customer.name.trim()}` : null,
    customer.date?.trim() ? `预计婚期：${customer.date.trim()}` : null,
    customer.note?.trim() ? `定制备注：${customer.note.trim()}` : null,
    `----------------`,
    ...items.map(
      (it, idx) =>
        `${idx + 1}. [${KIND_LABELS[it.kind] || '高定甄选'}] ${it.name} × ${it.qty || 1}（${formatMoney(it.price * (it.qty || 1))}）\n   规格：${it.subtitle || '一价全包高定交付'}`,
    ),
    ...(sections.length > 0
      ? [
          `----------------`,
          `各款婚纱动作 / 背景搭配（每套可选不同组合）：`,
          ...sections.flatMap((s) => [
            `【${s.name}】`,
            ...s.combos.map(
              (c, i) =>
                `   ${String(i + 1).padStart(2, '0')}. 动作：${c.action || '自选'} ＋ 背景：${c.backdrop || '自选'}`,
            ),
          ]),
        ]
      : []),
    `----------------`,
    freePhotoQty > 0
      ? `电影赠品减免：已减免 ${freePhotoQty} 套婚纱照${giftDiscount > 0 ? `（立减 ${formatMoney(giftDiscount)}）` : ''}`
      : null,
    `已选合计：${setCount} 套造型 · ${photoCount} 张照片 · ${retouchCount} 张精修 · 参考总计 ${formatMoney(totalAmount)}`,
    `顾问微信/电话：${ADVISOR_INFO.phone}（${ADVISOR_INFO.name}）`,
  ].filter(Boolean)

  return lines.join('\n')
}
