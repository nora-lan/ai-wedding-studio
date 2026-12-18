import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const source = 'C:/Users/Honor/Desktop/ai婚纱男'
const target = 'public/images/grooms'

// 用户提供的 32 张图，按对话中给出的顺序排列
const numbers = [
  406, 407, 408, 409, 410, 419, 420, 422, 423, 424,
  425, 426, 428, 429, 430, 431, 432, 433, 434, 435,
  436, 437, 438, 439, 411, 412, 413, 414, 415, 416,
  417, 418,
]

fs.mkdirSync(target, { recursive: true })

const all = fs.readdirSync(source).filter((name) => name.endsWith('.png'))

for (const [index, number] of numbers.entries()) {
  const file = all.find((name) => name.includes(`_${number}_`))
  if (!file) throw new Error(`missing source image: ${number}`)
  const id = String(index + 1).padStart(2, '0')
  const output = path.join(target, `groom-${id}.webp`)
  await sharp(path.join(source, file))
    .resize({ width: 1000 })
    .webp({ quality: 82 })
    .toFile(output)
  console.log(`${id} ${file} -> ${output}`)
}

console.log(`done: ${numbers.length} images`)
