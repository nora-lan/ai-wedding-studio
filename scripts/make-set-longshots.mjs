// 为每个作品组生成一张上下拼接的竖版长图（照片自带品牌水印）
// 参考：小红书 / 电商详情页那种上下无缝拼接、滚动一次看完的长图
import fs from 'node:fs'
import sharp from 'sharp'
import { gallerySets, galleryImage } from '../src/data/gallery.js'

const OUT = 'public/images/gallery-sets'
const WIDTH = 720
const GAP = 6 // 照片之间的深色细缝
const BG = { r: 16, g: 13, b: 12, alpha: 1 }

fs.mkdirSync(OUT, { recursive: true })

let total = 0
for (let i = 0; i < gallerySets.length; i += 1) {
  const set = gallerySets[i]
  const no = String(i + 1).padStart(2, '0')
  const layers = []
  let height = GAP

  for (const id of set.images) {
    const src = 'public' + galleryImage(id)
    const buf = await sharp(src).resize({ width: WIDTH }).jpeg({ quality: 82 }).toBuffer()
    const meta = await sharp(buf).metadata()
    layers.push({ input: buf, left: 0, top: height })
    height += meta.height + GAP
  }

  const file = `${OUT}/set-${no}.jpg`
  await sharp({ create: { width: WIDTH, height, channels: 3, background: BG } })
    .composite(layers)
    .jpeg({ quality: 82 })
    .toFile(file)
  const size = fs.statSync(file).size
  total += size
  console.log(`set-${no}.jpg | ${set.title} | ${set.images.length} 张 | ${WIDTH}x${height} | ${(size / 1024).toFixed(0)} KB`)
}
console.log('---')
console.log(`${gallerySets.length} 组长图，合计 ${(total / 1024 / 1024).toFixed(2)} MB`)
