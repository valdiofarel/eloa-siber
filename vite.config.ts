import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Daftar file di public/gambar dibaca saat build. Saat `npm run dev`, mulai ulang setelah menambah gambar.
const gambar = readdirSync('public/gambar').filter((f) => /\.(jpe?g|png|webp|svg)$/i.test(f))

// CSP dipasang setelah build: script inline diizinkan lewat hash-nya saja.
function csp(): Plugin {
  let supabase = ''
  return {
    name: 'csp',
    apply: 'build',
    configResolved(c) {
      const url = loadEnv(c.mode, c.root).VITE_SUPABASE_URL
      supabase = url ? new URL(url).origin : ''
    },
    closeBundle() {
      const html = readFileSync('dist/index.html', 'utf8')
      const hash = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
        .map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
      const aturan = [
        "default-src 'self'",
        `script-src ${hash.join(' ')}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        `connect-src 'self' ${supabase}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
      writeFileSync('dist/index.html', html.replace('<meta charset="UTF-8" />', () => `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${aturan}">`))
    },
  }
}

export default defineConfig({
  base: '/',
  server: { host: '0.0.0.0', port: 3000, allowedHosts: true },
  define: { __GAMBAR__: JSON.stringify(gambar) },
  plugins: [react(), viteSingleFile(), csp()],
})
