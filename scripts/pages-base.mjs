// GitHub Pages 构建后处理：项目里图片/视频使用根绝对路径（/images/...、/videos/...），
// Vite 的 base 只会重写它自己处理的资源引用，不会改 JS 字符串里的路径。
// 这里在构建产物中给这些硬编码路径补上仓库子路径前缀，且避免重复添加。
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const BASE = '/ai-wedding-studio'
const DIST = 'dist'

function walk(dir) {
  const files = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      files.push(...walk(full))
    } else {
      files.push(full)
    }
  }
  return files
}

let patched = 0
for (const file of walk(DIST)) {
  const ext = extname(file)
  if (!['.js', '.css', '.html'].includes(ext)) continue
  const before = readFileSync(file, 'utf8')
  // 匹配 "/images/、'/videos/ 等，前面不能紧跟着 /ai-wedding-studio 或 http(s)://
  const after = before.replace(/(["'`(])\/(images|videos)\//g, (m, q, dir) => {
    return `${q}${BASE}/${dir}/`
  })
  if (after !== before) {
    writeFileSync(file, after)
    patched++
  }
}

console.log(`[pages-base] 已为 ${patched} 个产物文件补上资源路径前缀`)
