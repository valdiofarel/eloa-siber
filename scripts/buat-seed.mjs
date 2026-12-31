// Mengubah src/data/materi.ts menjadi supabase/seed.sql
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'

const hasil = await build({ entryPoints: ['src/data/materi.ts'], bundle: true, format: 'esm', write: false })
const { BIDANG } = await import('data:text/javascript;base64,' + Buffer.from(hasil.outputFiles[0].text).toString('base64'))

const t = (s) => `'${String(s).replaceAll("'", "''")}'`
const j = (o) => t(JSON.stringify(o)) + '::jsonb'
const sql = ['begin;']
BIDANG.forEach((b, x) => {
  sql.push(`insert into bidang values (${t(b.id)},${t(b.nama)},${t(b.warna)},${t(b.deskripsi)},${j(b.referensi)},${x});`)
  b.ilmu.forEach((i, y) => {
    const ilmuId = `(select id from ilmu where bidang_id=${t(b.id)} and urutan=${y})`
    sql.push(`insert into ilmu (bidang_id,nama,segera,urutan) values (${t(b.id)},${t(i.nama)},${j(i.segera ?? [])},${y});`)
    i.pelajaran.forEach(({ id, judul, menit, ...konten }, z) =>
      sql.push(`insert into pelajaran values (${t(id)},${ilmuId},${t(judul)},${menit},${j(konten)},${z});`))
  })
})
sql.push('commit;')
writeFileSync('supabase/seed.sql', sql.join('\n') + '\n')
console.log('supabase/seed.sql dibuat,', sql.length - 2, 'baris data')
