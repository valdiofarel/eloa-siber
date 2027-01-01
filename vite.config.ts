import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Daftar file di public/gambar dibaca saat build. Saat `npm run dev`, mulai ulang setelah menambah gambar.
const gambar = readdirSync('public/gambar').filter((f) => /\.(jpe?g|png|webp|svg)$/i.test(f))

export default defineConfig({ base: './', define: { __GAMBAR__: JSON.stringify(gambar) }, plugins: [react(), viteSingleFile()] })
