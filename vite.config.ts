import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function offlinePrecachePlugin(): Plugin {
  return {
    name: 'offline-precache-sw',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      const swPath = path.join(distDir, 'sw.js')
      if (!fs.existsSync(swPath)) return

      const urls = new Set<string>(['/', '/index.html'])
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name)
          if (entry.isDirectory()) {
            walk(full)
          } else {
            const rel = '/' + path.relative(distDir, full).replace(/\\/g, '/')
            if (rel !== '/sw.js') {
              urls.add(rel)
            }
          }
        }
      }
      walk(distDir)

      const swSource = fs.readFileSync(swPath, 'utf8')
      const updated = swSource.replace(
        /const PRECACHE_URLS = \[[\s\S]*?\]/,
        `const PRECACHE_URLS = ${JSON.stringify(Array.from(urls).sort(), null, 2)}`,
      )
      fs.writeFileSync(swPath, updated, 'utf8')
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlinePrecachePlugin()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('framer-motion') || id.includes('gsap')) {
            return 'motion'
          }
          if (id.includes('lucide-react')) {
            return 'icons'
          }
          return undefined
        },
      },
    },
  },
})
