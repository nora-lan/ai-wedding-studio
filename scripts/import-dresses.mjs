import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const source = 'C:/Users/Honor/Desktop/ai婚纱女'
const target = 'public/images/dresses'

fs.mkdirSync(target, { recursive: true })

const files = fs.readdirSync(source).filter((name) => name.endsWith('.png')).sort()

for (const [index, file] of files.entries()) {
  const number = String(index + 1).padStart(2, '0')
  const output = path.join(target, `dress-${number}.webp`)
  await sharp(path.join(source, file))
    .resize({ width: 1000 })
    .webp({ quality: 82 })
    .toFile(output)
  console.log(`${number} ${file} -> ${output}`)
}

console.log(`done: ${files.length} images`)
