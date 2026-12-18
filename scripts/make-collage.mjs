// 生成作品集底部「作品合成」长图：2 列 × 3 行，参考小红书宫格拼图
import sharp from 'sharp'

const ids = [8, 9, 10, 11, 12, 7]
const cell = 500
const gap = 6
const cols = 2
const rows = 3
const bg = { r: 238, g: 234, b: 228 }
const W = cols * cell + (cols + 1) * gap
const H = rows * cell + (rows + 1) * gap

const layers = []
for (let i = 0; i < ids.length; i += 1) {
  const id = ids[i]
  const src = `public/images/gallery/gallery-${String(id).padStart(2, '0')}.webp`
  const tile = await sharp(src)
    .resize({ width: cell, height: cell, fit: 'contain', background: bg })
    .flatten({ background: bg })
    .jpeg({ quality: 90 })
    .toBuffer()
  const c = i % cols
  const r = Math.floor(i / cols)
  layers.push({ input: tile, left: gap + c * (cell + gap), top: gap + r * (cell + gap) })
}

const out = await sharp({ create: { width: W, height: H, channels: 3, background: bg } })
  .composite(layers)
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile('public/images/gallery-collage.jpg')

console.log('collage', W, H, Math.round(out.size / 1024) + 'KB', 'ids:', ids.join(','))
