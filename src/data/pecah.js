// Memecah teks satu modul (bab) menjadi bagian berdasarkan subbab bernomor "## 1.2. ...".
export function pecah(isi) {
  const bagian = [{ judul: 'Pengantar modul', isi: [] }]
  let kode = false
  for (const l of isi.split('\n')) {
    if (l.startsWith('```')) kode = !kode
    const m = !kode && l.match(/^## +\**(\d+\.\d+\..*)$/)
    if (m) bagian.push({ judul: m[1].replace(/[*_\\]/g, '').trim(), isi: [] })
    else bagian[bagian.length - 1].isi.push(l)
  }
  const hasil = bagian.map((b) => ({ judul: b.judul, isi: b.isi.join('\n').trim() }))
  const hidup = hasil.filter((b, n) => n > 0 || b.isi.length > 200 || hasil.length === 1)
  if (hidup.length === 1 && hidup[0].judul === 'Pengantar modul') hidup[0].judul = 'Isi modul'
  return hidup
}

// Memecah teks satu bagian menjadi halaman pendek. Blok kode dan tabel tidak pernah terpotong.
export function halaman(isi, batas = 3500) {
  const blok = []
  let kumpul = []
  let kode = false
  for (const l of isi.split('\n')) {
    if (/^\s*```/.test(l)) kode = !kode
    if (!kode && l.trim() === '') {
      if (kumpul.length) blok.push(kumpul.join('\n'))
      kumpul = []
    } else kumpul.push(l)
  }
  if (kumpul.length) blok.push(kumpul.join('\n'))

  const judul = (b) => /^#{1,6} /.test(b)
  const hasil = []
  let isiHalaman = []
  let panjang = 0
  for (const b of blok) {
    const penuh = panjang + b.length > batas || (judul(b) && panjang > batas * 0.6)
    // Judul tidak boleh tertinggal sendirian di dasar halaman.
    if (penuh && panjang > 0 && !judul(isiHalaman[isiHalaman.length - 1])) {
      hasil.push(isiHalaman.join('\n\n'))
      isiHalaman = []
      panjang = 0
    }
    isiHalaman.push(b)
    panjang += b.length
  }
  if (panjang < 700 && hasil.length) hasil[hasil.length - 1] += '\n\n' + isiHalaman.join('\n\n')
  else hasil.push(isiHalaman.join('\n\n'))
  return hasil
}
