import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// 本地开发 base 为根路径；`vite build --mode pages` 时切到 GitHub Pages 的仓库子路径
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/ai-wedding-studio/' : '/',
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: true,
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
}))
