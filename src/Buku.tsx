import { useEffect, useState } from 'react'
import { Marked } from 'marked'
import BUKU from './data/buku.json'
import { ambilIsiBab } from './data/sumber'

// HTML mentah di dalam buku ditampilkan sebagai teks, gambar dan tautan berbahaya dibuang.
const aman = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const md = new Marked({
  renderer: {
    html: ({ text }) => aman(text),
    image: ({ text }) => aman(text),
    link({ href, tokens }) {
      const teks = this.parser.parseInline(tokens)
      return /^https?:\/\//.test(href) ? `<a href="${aman(href)}" target="_blank" rel="noreferrer">${teks}</a>` : teks
    },
  },
})

const Atribusi = () => (
  <p className="atribusi">
    Karya Onno W. Purbo, lisensi <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.
    Diubah: dipecah per bab untuk dibaca di eloa siber.
  </p>
)

export default function HalamanBuku({ rute }: { rute: string }) {
  const [, id, no] = rute.match(/^buku-([a-z0-9-]+?)(?:--(\d+))?$/) ?? []
  const buku = BUKU.find((b) => b.id === id)
  if (buku && no !== undefined && buku.bab[+no]) return <Bab key={rute} id={buku.id} judulBuku={buku.judul} bab={buku.bab} n={+no} />
  if (buku)
    return (
      <>
        <a className="balik" href="#buku">← Semua buku</a>
        <h1>{buku.judul}</h1>
        <Atribusi />
        <ul className="baris">
          {buku.bab.map((b, n) => <li key={n}><a href={`#buku-${buku.id}--${n}`}><span>{b}</span></a></li>)}
        </ul>
      </>
    )
  return (
    <>
      <h1>Buku</h1>
      <p className="pengantar">Seri AI Pentest untuk bacaan mendalam. Kuasai dulu dasar, jaringan, dan Linux.</p>
      <ul className="baris">
        {BUKU.map((b) => <li key={b.id}><a href={'#buku-' + b.id}><span>{b.judul}</span><em>{b.bab.length} bagian</em></a></li>)}
      </ul>
      <Atribusi />
    </>
  )
}

function Bab({ id, judulBuku, bab, n }: { id: string; judulBuku: string; bab: string[]; n: number }) {
  const [isi, setIsi] = useState<string | null>()
  useEffect(() => {
    ambilIsiBab(`${id}-${n}`).then((t) => setIsi(md.parse(t) as string)).catch(() => setIsi(null))
  }, [id, n])
  return (
    <article>
      <a className="balik" href={'#buku-' + id}>← {judulBuku}</a>
      <h1>{bab[n]}</h1>
      <Atribusi />
      {isi === undefined && <p role="status">Memuat bab…</p>}
      {isi === null && <p role="status">Teks bab tidak ada di pratinjau ini. Jalankan proyek di laptop atau sambungkan database untuk membacanya.</p>}
      {isi && <div className="isi-buku" dangerouslySetInnerHTML={{ __html: isi }} />}
      <div className="aksi">
        {n > 0 && <a href={`#buku-${id}--${n - 1}`}>← Sebelumnya</a>}
        {n < bab.length - 1 && <a href={`#buku-${id}--${n + 1}`}>Berikutnya: {bab[n + 1]}</a>}
      </div>
    </article>
  )
}
