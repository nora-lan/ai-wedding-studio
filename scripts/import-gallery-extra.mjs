import fs from 'node:fs'
import sharp from 'sharp'

const srcDir = 'C:/Users/Honor/Desktop/合照'
const outDir = 'public/images/gallery'
fs.mkdirSync(outDir, { recursive: true })

// 明确顺序：29 = 复古缎面(合影)、30 = 韩式冰蓝纱、31 = 复古缎面(亲吻)
const files = [
  '微信图片_20261215171521_506_117.png',
  '微信图片_20261215172505_510_117.png',
  '微信图片_20261215172548_511_117.png',
]

let totalIn = 0
let totalOut = 0

for (let i = 0; i < files.length; i += 1) {
  const src = `${srcDir}/${files[i]}`
  const dest = `${outDir}/gallery-${String(29 + i).padStart(2, '0')}.webp`
  const meta = await sharp(src).metadata()
  const info = await sharp(src)
    .rotate()
    .resize({ width: 1000, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(dest)
  totalIn += fs.statSync(src).size
  totalOut += info.size
  console.log(`${dest} <- ${files[i]} (${meta.width}x${meta.height}) ${Math.round(info.size / 1024)}KB`)
}

console.log('---')
console.log('input:', (totalIn / 1024 / 1024).toFixed(2), 'MB')
console.log('output:', (totalOut / 1024 / 1024).toFixed(2), 'MB')
