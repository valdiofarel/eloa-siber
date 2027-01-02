import { useEffect, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import { Marked } from 'marked'
import logo from './assets/logo.png'
import BUKU from './data/buku.json'
import { GLOSARIUM, LAB } from './data/glosarium'
import { halaman, pecah } from './data/pecah.js'
import { DICEK, EVENT, TAHUNAN } from './data/event'
import { ambilIsiBab } from './data/sumber'
import Landing from './Landing'

// Urutan belajar yang disarankan. Warna mengikuti logo.
const TOPIK = [
  ['penetration-test', 'Penetration Testing', 'kuning', 'Gambaran utuh pengujian keamanan berbantuan AI. Mulai dari sini.'],
  ['osint', 'OSINT', 'hijau', 'Mengumpulkan dan memverifikasi informasi dari sumber terbuka.'],
  ['vulnerability-analysis', 'Analisis Kerentanan', 'biru', 'Menemukan, menilai, dan memvalidasi kerentanan.'],
  ['rag', 'RAG untuk Keamanan', 'oranye', 'Membangun basis pengetahuan keamanan untuk AI lokal.'],
  ['mcp-dan-kali-linux', 'MCP dan Kali Linux', 'biru', 'Menghubungkan AI dengan alat keamanan secara terkendali.'],
  ['workflow', 'Workflow Pentest', 'hijau', 'Merangkai semuanya menjadi alur kerja dan laporan.'],
].flatMap(([id, nama, warna, deskripsi]) => {
  const buku = BUKU.find((b) => b.id === id)
  if (!buku) return []
  // Nomor asli (n) dipakai sebagai kunci data, jadi lampiran tidak menggeser modul.
  const semua = buku.bab.map((b, n) => ({ ...b, n }))
  const modul = semua.filter((b) => b.judul.startsWith('Bab ')).map((b) => ({ ...b, judul: b.judul.replace(/^Bab (\d+)\./, 'Modul $1.') }))
  const lampiran = semua.filter((b) => !b.judul.startsWith('Bab '))
  return [{ id, nama, warna, deskripsi, judulBuku: buku.judul, modul, lampiran }]
})
type Topik = (typeof TOPIK)[number]

// Gambar diambil dari folder public/gambar, dicocokkan lewat nama file (lihat public/gambar/BACA.md).
declare const __GAMBAR__: string[]
const cariGambar = (nama: string) => __GAMBAR__.find((f) => f.replace(/\.[^.]+$/, '').toLowerCase() === nama)

function Gambar({ nama, alt, kelas }: { nama: string; alt: string; kelas: string }) {
  const f = cariGambar(nama)
  return f ? <img className={kelas} src={'/gambar/' + encodeURIComponent(f)} alt={alt} loading="lazy" /> : null
}

const namaModul = (t: string, judul: string) => `${t}-modul${judul.match(/^Modul (\d+)/)?.[1]}`
// Lebar kotak mengikuti panjang teksnya.
const lentur = (teks: string, dasar: number, per: number) => ({ flex: `${teks.length} 1 ${Math.round(dasar + teks.length * per)}px` })

const kunci = (t: string, n: number, k: number) => `${t}/${n}/${k}`
const SEMUA = TOPIK.flatMap((t) => t.modul.flatMap((m) => m.bagian.map((judul, k) => ({ t, m, k, judul, id: kunci(t.id, m.n, k) }))))

function useSimpan<T>(nama: string, awal: T) {
  const [nilai, set] = useState<T>(() => {
    try { const s = localStorage.getItem(nama); return s ? (JSON.parse(s) as T) : awal } catch { return awal }
  })
  useEffect(() => { try { localStorage.setItem(nama, JSON.stringify(nilai)) } catch { /* penyimpanan tidak tersedia */ } }, [nama, nilai])
  return [nilai, set] as const
}

// Alamat tanpa tanda #, memakai History API.
const bacaRute = () => {
  // Tautan lama (#materi, #t--osint--0--1) dialihkan ke alamat baru.
  const lama = location.hash.slice(1)
  if (lama) {
    const baru = lama.startsWith('t--') ? 'materi/' + lama.slice(3).split('--').join('/') : lama === 'gambar' ? 'kelola-gambar' : lama
    history.replaceState(null, '', '/' + baru)
  }
  return location.pathname.replace(/^\/+|\/+$/g, '')
}

function useRute() {
  const [rute, set] = useState(bacaRute)
  useEffect(() => {
    const ubah = () => { set(bacaRute()); window.scrollTo(0, 0) }
    // Klik tautan di dalam web tidak memuat ulang halaman.
    const klik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest('a')
      const href = a?.getAttribute('href')
      if (!a || a.target || !href?.startsWith('/') || href.startsWith('//')) return
      e.preventDefault()
      history.pushState(null, '', href)
      ubah()
    }
    addEventListener('popstate', ubah)
    addEventListener('hashchange', ubah)
    document.addEventListener('click', klik)
    return () => {
      removeEventListener('popstate', ubah)
      removeEventListener('hashchange', ubah)
      document.removeEventListener('click', klik)
    }
  }, [])
  return rute
}

const MENU = [
  ['beranda', 'Beranda'],
  ['materi', 'Materi'],
  ['peta', 'Alur belajar'],
  ['event', 'Event'],
  ['lab', 'Tempat latihan'],
  ['glosarium', 'Kamus istilah'],
] as const

// Alamat: /materi/topik, /materi/topik/modul, /materi/topik/modul/bagian
const tautan = (t: string, n?: number, k?: number) => (n === undefined ? '/topik/' + t : '/materi/' + [t, n, k].filter((x) => x !== undefined).join('/'))

// Pita sutra: arus melintang yang terus bergeser. Seperempat resolusi, tanpa blur.
function AuroraCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const kanvas = ref.current
    const c = kanvas && kanvas.getContext("2d")
    if (kanvas == null || c == null) return
    let bingkai = 0
    const gambar = (ms: number) => {
      const w = Math.ceil(kanvas.clientWidth / 4), h = Math.ceil(kanvas.clientHeight / 4)
      if (kanvas.width - w || kanvas.height - h) { kanvas.width = w; kanvas.height = h }
      const t = ms / 1000
      const sudut = t * 0.45
      const dx = Math.cos(sudut) * w * 0.55
      const dy = Math.sin(sudut) * h * 0.45
      const g = c.createLinearGradient(w * 0.5 - dx, h * 0.5 - dy, w * 0.5 + dx, h * 0.5 + dy)
      const geser = 0.5 + 0.25 * Math.sin(t * 0.6)
      g.addColorStop(0, "#DBEAFE")
      g.addColorStop(Math.max(0.15, geser - 0.2), "#FAF9F5")
      g.addColorStop(Math.min(0.85, geser + 0.2), "#E0F2FE")
      g.addColorStop(1, "#FAF9F5")
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      bingkai = requestAnimationFrame(gambar)
    }
    bingkai = requestAnimationFrame(gambar)
    return () => cancelAnimationFrame(bingkai)
  }, [])
  return <canvas ref={ref} className="l-kanvas" aria-hidden="true" />
}

export default function App() {
  const rute = useRute()
  const [tema, setTema] = useSimpan<string>('eloq-mode', 'terang')
  const [samping, setSamping] = useSimpan<boolean>('eloq-samping', true)
  const [selesai, setSelesai] = useSimpan<string[]>('eloq-selesai', [])
  const [catatan, setCatatan] = useSimpan<Record<string, string>>('eloq-catatan', {})

  useEffect(() => { document.documentElement.dataset.tema = tema }, [tema])

  const [awal, idTopik, no, ke, hal] = rute.split('/')
  const topik = awal === 'materi' ? TOPIK.find((t) => t.id === idTopik) : undefined
  const silabus = awal === 'topik' ? TOPIK.find((t) => t.id === idTopik) : undefined
  const modul = topik && [...topik.modul, ...topik.lampiran].find((m) => String(m.n) === no)
  const k = Number(ke ?? 0)
  const aktif = topik || silabus ? 'materi' : rute === 'alur-belajar' ? 'peta' : rute === 'kelola-gambar' || MENU.some(([id]) => id === rute) ? rute : 'beranda'

  if (rute === '') return <div className="l-bungkus"><AuroraCanvas /><Landing topik={TOPIK} total={SEMUA.length} /></div>

  return (
    <div className={'kerangka' + (samping ? '' : ' tutup') + (topik ? ' belajar' : '')}>
      {!samping && <button className="buka-samping" onClick={() => setSamping(true)} aria-label="Buka menu samping">☰</button>}
      <aside>
        <button className="tutup-samping" onClick={() => setSamping(false)} aria-label="Tutup menu samping">«</button>
        <a className="merek" href="/beranda">
          <img src={logo} alt="eloq" width={44} height={44} />
          <span>eloq <small>siber</small></span>
        </a>
        {topik ? <SampingTopik key={topik.id} t={topik} no={modul?.n} k={modul ? k : undefined} selesai={selesai} /> : (
        <nav aria-label="Menu utama">
          {MENU.map(([id, nama]) => (
            <a key={id} href={'/' + id} aria-current={aktif === id ? 'page' : undefined}>{nama}</a>
          ))}
        </nav>
        )}
        <button className="tema" onClick={() => setTema(tema === 'gelap' ? 'terang' : 'gelap')}>
          {tema === 'gelap' ? '☀ Mode terang' : '☾ Mode gelap'}
        </button>
      </aside>
      <main>
        {topik && modul && modul.bagian[k] !== undefined ? (
          <Baca
            key={rute}
            t={topik}
            m={modul}
            k={k}
            h={Number(hal ?? 1) - 1}
            sudah={selesai.includes(kunci(topik.id, modul.n, k))}
            tandai={() => setSelesai((s) => [...new Set([...s, kunci(topik.id, modul.n, k)])])}
            catatan={catatan[kunci(topik.id, modul.n, k)] ?? ''}
            tulis={(isi) => setCatatan((c) => ({ ...c, [kunci(topik.id, modul.n, k)]: isi }))}
          />
        ) : topik || silabus ? <HalamanTopik key={(topik ?? silabus)!.id} t={(topik ?? silabus)!} selesai={selesai} />
          : aktif === 'materi' ? <Materi selesai={selesai} />
          : aktif === 'peta' ? <Peta selesai={selesai} />
          : aktif === 'event' ? <Acara />
          : aktif === 'lab' ? <Lab />
          : aktif === 'glosarium' ? <Glosarium />
          : aktif === 'kelola-gambar' ? <KelolaGambar />
          : <Beranda selesai={selesai} />}
      </main>
    </div>
  )
}

const hitung = (t: Topik, selesai: string[]) => {
  const ps = SEMUA.filter((x) => x.t === t)
  return { jadi: ps.filter((x) => selesai.includes(x.id)).length, total: ps.length }
}

function Bar({ nilai, total }: { nilai: number; total: number }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={nilai} aria-valuemin={0} aria-valuemax={total}>
      <i style={{ width: `${total ? (nilai / total) * 100 : 0}%` }} />
    </div>
  )
}

function DaftarTopik({ selesai }: { selesai: string[] }) {
  return (
    <ul className="kotak">
      {TOPIK.map((t) => {
        const h = hitung(t, selesai)
        return (
          <li key={t.id} style={lentur(t.deskripsi, 160, 2)}>
            <a href={tautan(t.id)}>
              <Gambar nama={t.id} alt="" kelas="sampul" />
              <strong>{t.nama}</strong>
              <span>{t.deskripsi}</span>
              <Bar nilai={h.jadi} total={h.total} />
              <em>{t.modul.length} modul, {h.jadi} dari {h.total} bagian selesai</em>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

function Beranda({ selesai }: { selesai: string[] }) {
  const lanjut = SEMUA.find((x) => !selesai.includes(x.id))
  const jadi = SEMUA.filter((x) => selesai.includes(x.id)).length
  const modulJadi = TOPIK.flatMap((t) => t.modul.map((m) => m.bagian.every((_, k) => selesai.includes(kunci(t.id, m.n, k))))).filter(Boolean).length
  return (
    <>
      <h1>{jadi ? 'Lanjutkan progres belajarmu' : 'Siap mulai eksplorasi siber hari ini?'}</h1>
      <p className="pengantar">{jadi}/{SEMUA.length} bagian selesai</p>
      <Bar nilai={jadi} total={SEMUA.length} />
      <br />
      <section className="lanjut">
        <div>
          {lanjut ? (
            <>
              <p>{lanjut.t.nama}</p>
              <h2>{lanjut.judul === 'Pengantar' ? lanjut.m.judul : lanjut.judul}</h2>
              {lanjut.judul !== 'Pengantar' && <p>{lanjut.m.judul}</p>}
              <a className="tombol" href={tautan(lanjut.t.id, lanjut.m.n, lanjut.k)}>Buka materi</a>
            </>
          ) : (
            <><h2>Semua bagian selesai</h2><p>Lanjutkan dengan praktik.</p><a className="tombol" href="/lab">Buka tempat latihan</a></>
          )}
        </div>
        <dl>
          <div><dt>Modul selesai</dt><dd>{modulJadi}</dd></div>
        </dl>
      </section>
      <h2>Topik</h2>
      <DaftarTopik selesai={selesai} />
    </>
  )
}

function Materi({ selesai }: { selesai: string[] }) {
  const [cari, setCari] = useState('')
  const q = cari.trim().toLowerCase()
  const hasil = q ? SEMUA.filter((x) => (x.judul + ' ' + x.m.judul + ' ' + x.t.nama).toLowerCase().includes(q)) : []
  return (
    <>
      <h1>Materi</h1>
      <input type="search" placeholder="Cari judul bagian, misalnya: DNS" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari materi" />
      {q ? (
        hasil.length ? (
          <ul className="baris">
            {hasil.slice(0, 40).map((x) => <li key={x.id}><a href={tautan(x.t.id, x.m.n, x.k)}><span>{x.judul}</span><em>{x.t.nama}</em></a></li>)}
          </ul>
        ) : <p>Belum ada judul dengan kata itu. Coba kata lain.</p>
      ) : <DaftarTopik selesai={selesai} />}
    </>
  )
}

const Atribusi = ({ t, judul }: { t: Topik; judul?: string }) => {
  const bab = judul?.match(/^Modul (\d+)/)?.[1]
  return (
    <p className="atribusi">
      Sumber: Onno W. Purbo, <cite>{t.judulBuku}</cite> (2026){bab ? `, Bab ${bab}` : ''}. Lisensi{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, dipecah per bagian untuk eloq siber.
    </p>
  )
}

function HalamanTopik({ t, selesai }: { t: Topik; selesai: string[] }) {
  // Modul pertama yang belum tuntas langsung terbuka.
  const [buka] = useState(() => t.modul.find((m) => m.bagian.some((_, k) => !selesai.includes(kunci(t.id, m.n, k))))?.n)
  const h = hitung(t, selesai)
  const pertama = t.modul[0]
  return (
    <>
      <a className="balik" href="/materi">← Semua topik</a>
      <header className="kepala">
        <div>
          <h1>{t.nama}</h1>
          <p className="pengantar">{t.deskripsi} Pilih modul untuk melihat isinya.</p>
          <p>{t.modul.length} modul, {h.total} bagian, {h.jadi} selesai</p>
          <Bar nilai={h.jadi} total={h.total} />
          {pertama && <a className="tombol" href={tautan(t.id, pertama.n, 0)}>Mulai Bab 1</a>}
        </div>
        <Gambar nama={t.id} alt={'Ilustrasi ' + t.nama} kelas="gambar-kecil" />
      </header>
      {t.modul.map((m) => {
        const jadi = m.bagian.filter((_, k) => selesai.includes(kunci(t.id, m.n, k))).length
        return (
          <details key={m.n} className="modul" name="modul" open={m.n === buka}>
            <summary>
              <span>{m.judul}</span>
              <em>{jadi} dari {m.bagian.length} selesai</em>
            </summary>
            <Gambar nama={namaModul(t.id, m.judul)} alt={'Ilustrasi ' + m.judul} kelas="gambar-lebar" />
            <ol>
              {m.bagian.map((judul, k) => {
                const ok = selesai.includes(kunci(t.id, m.n, k))
                return (
                  <li key={k}>
                    <a href={tautan(t.id, m.n, k)}>
                      <span className={'titik' + (ok ? ' penuh' : '')} aria-hidden />
                      <span>{judul}</span>
                      {ok && <em>Selesai</em>}
                    </a>
                  </li>
                )
              })}
            </ol>
            <Atribusi t={t} judul={m.judul} />
          </details>
        )
      })}
      <h2>Lampiran dan daftar pustaka</h2>
      <ul className="baris">
        {t.lampiran.map((m) => <li key={m.n}><a href={tautan(t.id, m.n, 0)}><span className="judul">{m.judul}</span></a></li>)}
      </ul>
      <Atribusi t={t} />
    </>
  )
}

// Saat membuka materi, menu kiri diganti susunan modul.
function SampingTopik({ t, no, k, selesai }: { t: Topik; no?: number; k?: number; selesai: string[] }) {
  // Di layar kecil daftar dilipat; pindah halaman menutupnya lagi.
  const [lihat, setLihat] = useState(false)
  useEffect(() => setLihat(false), [no, k])
  return (
    <div className="susunan">
      <a className="balik" href="/materi">← Menu utama</a>
      <a className="judul-topik" href={tautan(t.id)}>{t.nama}</a>
      <button className="lipat" aria-expanded={lihat} onClick={() => setLihat(!lihat)}>Daftar modul {lihat ? '▴' : '▾'}</button>
      <div className={'daftar-modul' + (lihat ? ' lihat' : '')}>
        {t.modul.map((m) => (
          <details key={`${m.n}-${m.n === no}`} name="samping" open={m.n === no}>
            <summary>{m.judul}</summary>
            {m.bagian.map((judul, i) => (
              <a key={i} href={tautan(t.id, m.n, i)} aria-current={m.n === no && i === k ? 'page' : undefined}>
                {judul}{selesai.includes(kunci(t.id, m.n, i)) ? ' ✓' : ''}
              </a>
            ))}
          </details>
        ))}
      </div>
    </div>
  )
}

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

// Saringan terakhir sebelum HTML masuk ke halaman.
const bersih = (html: string) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, ADD_ATTR: ['target'], FORBID_TAGS: ['img', 'style', 'form'] })

function Baca({ t, m, k, h, sudah, tandai, catatan, tulis }: { t: Topik; m: Topik['modul'][number]; k: number; h: number; sudah: boolean; tandai: () => void; catatan: string; tulis: (s: string) => void }) {
  const [daftar, setDaftar] = useState<string[] | null>()
  useEffect(() => {
    ambilIsiBab(`${t.id}-${m.n}`)
      // Lampiran tidak dipecah, tampil utuh.
      .then((teks) => setDaftar(m.judul.startsWith('Modul ') ? halaman(pecah(teks)[k]?.isi ?? '') : halaman(teks)))
      .catch(() => setDaftar(null))
  }, [t.id, m.n, m.judul, k])
  const total = daftar?.length ?? 1
  const ini = Math.min(Math.max(h || 0, 0), total - 1)
  const isi = daftar === undefined ? undefined : daftar === null ? null : bersih(md.parse(daftar[ini] ?? '') as string)
  const akhir = ini === total - 1
  const ke = (n: number) => tautan(t.id, m.n, k) + (n ? `/${n + 1}` : '')
  const urut = SEMUA.findIndex((x) => x.id === kunci(t.id, m.n, k))
  const lalu = urut > 0 ? SEMUA[urut - 1] : undefined
  const berikut = urut >= 0 ? SEMUA[urut + 1] : undefined
  const modul = m.judul.startsWith('Modul ')
  return (
    <article className="baca">
      <a className="balik" href={tautan(t.id)}>← {t.nama}</a>
      <p className="pengantar">{modul ? `${m.judul} (bagian ${k + 1} dari ${m.bagian.length})` : t.judulBuku}</p>
      <h1>{modul ? m.bagian[k] : m.judul}</h1>
      {isi === undefined && <p className="status-baca" role="status">Memuat materi…</p>}
      {isi === null && <p className="status-baca status-gagal" role="status">Materi gagal dimuat. Periksa internet lalu muat ulang halaman.</p>}
      {total > 1 && (
        <div className="posisi">
          <span>Halaman {ini + 1} dari {total}</span>
          <Bar nilai={ini + 1} total={total} />
        </div>
      )}
      {modul && ini === 0 && <Gambar nama={`${namaModul(t.id, m.judul)}-bagian${k + 1}`} alt={'Ilustrasi ' + m.bagian[k]} kelas="gambar-lebar" />}
      {isi && <div className="isi-buku" dangerouslySetInnerHTML={{ __html: isi }} />}
      <Atribusi t={t} judul={m.judul} />
      {modul && isi && akhir && (
        <>
          <label className="catatan">
            Catatanmu
            <textarea rows={4} value={catatan} onChange={(e) => tulis(e.target.value)} placeholder="Tulis dengan kata-katamu sendiri. Tersimpan otomatis di perangkat ini." />
          </label>
          <div className="aksi">
            <button className="tombol" disabled={sudah} onClick={tandai}>{sudah ? 'Sudah selesai ✓' : 'Tandai selesai'}</button>
          </div>
        </>
      )}
      <nav className="pindah" aria-label="Pindah bagian">
        {ini > 0 ? (
          <a href={ke(ini - 1)}><strong>← Sebelumnya</strong><span>Halaman {ini}</span></a>
        ) : lalu && (
          <a href={tautan(lalu.t.id, lalu.m.n, lalu.k)}>
            <strong>← Sebelumnya</strong><span>{lalu.judul}</span>
          </a>
        )}
        {!akhir ? (
          <a className="sesudah" href={ke(ini + 1)}><strong>Berikutnya →</strong><span>Halaman {ini + 2}</span></a>
        ) : berikut && (
          <a className="sesudah" href={tautan(berikut.t.id, berikut.m.n, berikut.k)}>
            <strong>Berikutnya →</strong><span>{berikut.judul}</span>
          </a>
        )}
      </nav>
    </article>
  )
}

const TAHAP = [
  ['Fondasi', 'Pahami metodologi, etika, dan lab pengujian.', ['penetration-test']],
  ['Cari dan nilai', 'Kumpulkan informasi lalu analisis kerentanannya.', ['osint', 'vulnerability-analysis']],
  ['Bekali AI', 'Beri AI pengetahuan dan akses alat yang terkendali.', ['rag', 'mcp-dan-kali-linux']],
  ['Rangkai', 'Satukan menjadi alur kerja dan laporan.', ['workflow']],
] as const

function Peta({ selesai }: { selesai: string[] }) {
  return (
    <>
      <h1>Alur belajar</h1>
      <p className="pengantar">Urutan yang disarankan. Buku-buku ini mengandaikan kamu sudah mengenal dasar Linux, jaringan, dan Python.</p>
      <ol className="peta">
        {TAHAP.map(([nama, ket, ids]) => (
          <li key={nama}>
            <h2>{nama}</h2>
            <p>{ket}</p>
            {TOPIK.filter((t) => (ids as readonly string[]).includes(t.id)).map((t) => {
              const h = hitung(t, selesai)
              return <a key={t.id} className="chip" href={tautan(t.id)}>{t.nama} ({h.jadi}/{h.total})</a>
            })}
          </li>
        ))}
      </ol>
    </>
  )
}

function Lab() {
  return (
    <>
      <h1>Tempat latihan</h1>
      <p className="pengantar">Tempat legal untuk praktik. Jangan pernah mencoba teknik serangan ke sistem tanpa izin.</p>
      <ul className="baris">
        {LAB.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer"><span>{l.nama}</span><em>{l.isi}</em></a></li>)}
      </ul>
    </>
  )
}

function Glosarium() {
  const [cari, setCari] = useState('')
  const hasil = GLOSARIUM.filter(([a, b]) => (a + b).toLowerCase().includes(cari.toLowerCase()))
  return (
    <>
      <h1>Kamus istilah</h1>
      <input type="search" placeholder="Cari istilah" aria-label="Cari istilah" value={cari} onChange={(e) => setCari(e.target.value)} />
      {hasil.length ? <dl className="istilah">{hasil.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : <p>Istilah belum ada.</p>}
    </>
  )
}

// Halaman bantu (/kelola-gambar): daftar nama file yang dipakai tiap topik dan modul.
function KelolaGambar() {
  const baris = (nama: string, judul: string) => (
    <tr key={nama}><td>{judul}</td><td><code>{nama}.jpg</code></td><td>{cariGambar(nama) ? 'Sudah ada' : 'Belum'}</td></tr>
  )
  return (
    <>
      <h1>Kelola gambar</h1>
      <p className="pengantar">Unggah gambar dengan nama di bawah ini (boleh jpg, png, atau webp). Web diperbarui sekitar 2 menit kemudian. Gambar per bagian: tambahkan <code>-bagian2</code> di belakang nama modul.</p>
      <p><a className="tombol" href="https://github.com/valdiofarel/eloa-siber/upload/main/public/gambar" target="_blank" rel="noreferrer">Unggah di GitHub</a></p>
      {TOPIK.map((t) => (
        <section key={t.id}>
          <h2>{t.nama}</h2>
          <div className="gulir"><table><tbody>
            {baris(t.id, 'Sampul topik')}
            {t.modul.map((m) => baris(namaModul(t.id, m.judul), m.judul))}
          </tbody></table></div>
        </section>
      ))}
    </>
  )
}

function Acara() {
  const hariIni = new Date().toLocaleDateString('sv-SE')
  const datang = EVENT.filter((e) => e.sampai >= hariIni)
  const kartu = (e: { id: string; nama: string; jadwal: string; info: string; url: string }) => (
    <li key={e.id}>
      <Gambar nama={`event-${e.id}`} alt="" kelas="gambar-event" />
      <h3>{e.nama}</h3>
      <p>{e.jadwal}</p>
      <p className="pengantar">{e.info}</p>
      <a href={e.url} target="_blank" rel="noreferrer">Buka situs resmi</a>
    </li>
  )
  return (
    <>
      <h1>Event</h1>
      <p className="pengantar">Lomba keamanan siber. Dicek {DICEK}; jadwal bisa berubah, jadi pastikan lagi di situs penyelenggara.</p>
      <h2>Akan datang</h2>
      {datang.length ? <ul className="acara">{datang.map(kartu)}</ul> : <p>Belum ada jadwal baru. Lihat lomba tahunan di bawah.</p>}
      <h2>Rutin tiap tahun</h2>
      <ul className="acara">{TAHUNAN.map(kartu)}</ul>
    </>
  )
}
