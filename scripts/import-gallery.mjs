import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const srcDir = 'C:/Users/Honor/Desktop/套餐/1'
const outDir = 'public/images/gallery'
fs.mkdirSync(outDir, { recursive: true })

const files = fs
  .readdirSync(srcDir)
  .filter((name) => name.toLowerCase().endsWith('.png'))
  .sort()

console.log('source files:', files.length)

let totalIn = 0
let totalOut = 0
const sizes = []

for (let index = 0; index < files.length; index += 1) {
  const src = path.join(srcDir, files[index])
  const name = `gallery-${String(index + 1).padStart(2, '0')}.webp`
  const dest = path.join(outDir, name)
  const meta = await sharp(src).metadata()
  const info = await sharp(src)
    .rotate()
    .resize({ width: 1000, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(dest)
  totalIn += fs.statSync(src).size
  totalOut += info.size
  sizes.push(`${meta.width}x${meta.height}`)
  console.log(`${name} <- ${files[index]} (${meta.width}x${meta.height}) ${Math.round(info.size / 1024)}KB`)
}

console.log('---')
console.log('output files:', files.length)
console.log('input:', (totalIn / 1024 / 1024).toFixed(2), 'MB')
console.log('output:', (totalOut / 1024 / 1024).toFixed(2), 'MB')
console.log('ratios:', [...new Set(sizes)].join(', '))
