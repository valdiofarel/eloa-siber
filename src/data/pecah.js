// Memecah teks satu modul (bab) menjadi bagian berdasarkan subbab bernomor "## 1.2. ...".
export function pecah(isi) {
  const bagian = [{ judul: 'Pengantar modul', isi: [] }]
  let kode = false
  for (const l of isi.split('\n')) {
    if (l.startsWith('```')) kode = !kode
    const m = !kode && l.match(/^## +\**(\d+\.\d+\.?.*)$/)
    if (m) bagian.push({ judul: m[1].replace(/[*_\\]/g, '').trim(), isi: [] })
    else bagian[bagian.length - 1].isi.push(l)
  }
  const hasil = bagian.map((b) => ({ judul: b.judul, isi: b.isi.join('\n').trim() }))
  const hidup = hasil.filter((b, n) => n > 0 || b.isi.length > 200 || hasil.length === 1)
  if (hidup.length === 1 && hidup[0].judul === 'Pengantar modul') hidup[0].judul = 'Isi modul'
  return hidup
}
