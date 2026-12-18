// 给所有展示用 WebP 叠加品牌水印（可重复运行）
// 无水印母版保存在 scripts/.master-images/，不在 public 下、不会进入构建产物
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const imageRoot = 'public/images'
const masterRoot = 'scripts/.master-images'

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })

const files = walk(imageRoot).filter((file) => file.toLowerCase().endsWith('.webp'))
console.log('webp files:', files.length)

function watermarkSvg(width, height) {
  const fsMain = Math.max(9, Math.round(Math.min(width, height) * 0.042))
  const fsSub = Math.max(7, Math.round(fsMain * 0.56))
  const pad = Math.round(Math.min(width, height) * 0.05)
  const mainY = height - pad - Math.round(fsSub * 2)
  const subY = height - pad
  const x = pad
  const ls1 = (fsMain * 0.36).toFixed(1)
  const ls2 = (fsMain * 0.16).toFixed(1)
  const main = 'ORILUX'
  const sub = '曜境光影 · AI WEDDING STUDIO'
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <g font-family="Microsoft YaHei, SimHei, Arial, sans-serif" font-weight="400">
    <text x="${x + 1}" y="${mainY + 1}" font-size="${fsMain}" letter-spacing="${ls1}" fill="#000000" fill-opacity="0.26">${main}</text>
    <text x="${x}" y="${mainY}" font-size="${fsMain}" letter-spacing="${ls1}" fill="#ffffff" fill-opacity="0.7">${main}</text>
    <text x="${x + 1}" y="${subY + 1}" font-size="${fsSub}" letter-spacing="${ls2}" fill="#000000" fill-opacity="0.24">${sub}</text>
    <text x="${x}" y="${subY}" font-size="${fsSub}" letter-spacing="${ls2}" fill="#ffffff" fill-opacity="0.56">${sub}</text>
  </g>
</svg>`)
}

let total = 0
for (const file of files) {
  const rel = path.relative(imageRoot, file)
  const master = path.join(masterRoot, rel)
  fs.mkdirSync(path.dirname(master), { recursive: true })
  if (!fs.existsSync(master)) fs.copyFileSync(file, master)

  const { width, height } = await sharp(master).metadata()
  const out = await sharp(master)
    .composite([{ input: watermarkSvg(width, height), left: 0, top: 0 }])
    .webp({ quality: 84, effort: 5 })
    .toFile(file)
  total += out.size
}
console.log('output total:', (total / 1024 / 1024).toFixed(2), 'MB')
