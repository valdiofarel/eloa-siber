// Memecah buku .md menjadi bab: public/buku/*.json, src/data/buku.json, supabase/buku_bab.csv
// Pakai: node scripts/impor-buku.mjs <folder-berisi-md>
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pecah } from '../src/data/pecah.js'

const asal = process.argv[2]
mkdirSync('public/buku', { recursive: true })
const csv = (v) => `"${String(v).replaceAll('"', '""')}"`
const baris = ['id,buku_id,buku_judul,urutan,judul,isi']
const daftar = []
const rapi = (s) => s.replace(/[*_\\]/g, '').trim().toLowerCase().replace(/(^|[\s(\/-])\p{L}/gu, (c) => c.toUpperCase())
  .replace(/\b(Ai|Mcp|Osint|Rag|Dns|Rdap|Ip|Asn|Tls|Http|Cve|Cwe|Cvss|Epss|Kev|Cisa|Cpe|Api|Pdf|N8n)\b/g, (w) => (w === 'N8n' ? 'n8n' : w.toUpperCase()))

for (const file of readdirSync(asal).filter((f) => f.endsWith('.md')).sort()) {
  const nama = file.match(/AI Pentest_ (.+), \d{4}/)[1].replace('Workfllow', 'Workflow')
  const id = nama.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const bab = []
  let kini
  for (const l of readFileSync(join(asal, file), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^# +\**((?:BAB|LAMPIRAN|DAFTAR PUSTAKA).*)$/)
    if (m) bab.push((kini = { judul: rapi(m[1]), isi: [] }))
    else kini?.isi.push(l)
  }
  const judul = 'AI Pentest: ' + nama
  daftar.push({ id, judul, bab: bab.map((b) => ({ judul: b.judul, bagian: pecah(b.isi.join('\n').trim()).map((x) => x.judul) })) })
  bab.forEach((b, n) => {
    const isi = b.isi.join('\n').trim()
    writeFileSync(`public/buku/${id}-${n}.json`, JSON.stringify({ isi }))
    baris.push([`${id}-${n}`, id, judul, n, b.judul, isi].map(csv).join(','))
  })
}
writeFileSync('src/data/buku.json', JSON.stringify(daftar, null, 1))
writeFileSync('supabase/buku_bab.csv', baris.join('\n') + '\n')
console.log(daftar.map((b) => `${b.judul}: ${b.bab.length} bab, ${b.bab.reduce((n, x) => n + x.bagian.length, 0)} bagian`).join('\n'))
