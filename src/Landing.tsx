import { useEffect, useRef, useState } from 'react'
import logo from './assets/logo.png'
import './landing.css'

type Ringkas = { id: string; nama: string; deskripsi: string; modul: readonly unknown[] }

const GAMBAR: Record<string, string> = { 'penetration-test': 'pentest', osint: 'osint', 'vulnerability-analysis': 'kerentanan', rag: 'rag', 'mcp-dan-kali-linux': 'mcp-kali', workflow: 'workflow' }

const MENU = [['kurikulum', 'Kurikulum'], ['mini-lab', 'Mini Lab'], ['keunggulan', 'Keunggulan']]

// Tombol, bukan tautan #: aplikasi mengalihkan alamat ber-# ke halaman lain.
const gulirKe = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

const TAB = [
  { nama: 'OSINT Lookup', topik: 'osint', perintah: 'whois example.com && dig +short NS example.com', keluaran: ['[*] Membaca data registrasi domain', 'Domain Name: EXAMPLE.COM', '[*] Mengumpulkan name server', '[*] Catat hasilnya', '[✓] Verifikasi dengan sumber kedua'] },
  { nama: 'HTTP Header', topik: 'vulnerability-analysis', perintah: 'curl -I https://example.com', keluaran: ['HTTP/2 200', 'content-type: text/html', '[?] Periksa Content-Security-Policy', '[?] Periksa Strict-Transport-Security', '[?] Periksa X-Content-Type-Options'] },
  { nama: 'Prompt Audit', topik: 'mcp-dan-kali-linux', perintah: 'audit "Pindai semua host yang kamu temukan."', keluaran: ['[*] Memeriksa batasan prompt', '[!] Target tidak dibatasi', '[!] Izin pengujian tidak disebut', '[>] Sebut cakupan yang diizinkan', '[>] Minta persetujuan tiap perintah'] },
]

// Satu kali jalan: elemen [data-muncul] ditandai saat masuk layar.
function useMuncul() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver((daftar) => daftar.forEach((d) => {
      if (!d.isIntersecting) return
      ;(d.target as HTMLElement).dataset.tampil = ''
      io.unobserve(d.target)
    }), { threshold: 0.15 })
    ref.current?.querySelectorAll('[data-muncul]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

function Angka({ nilai }: { nilai: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(nilai)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let bingkai = 0
    const io = new IntersectionObserver(([d]) => {
      if (!d.isIntersecting) return
      io.disconnect()
      const mulai = performance.now()
      const jalan = (t: number) => {
        const p = Math.min(Math.max((t - mulai) / 900, 0), 1)
        setN(Math.round(nilai * (1 - (1 - p) ** 3)))
        if (p < 1) bingkai = requestAnimationFrame(jalan)
      }
      bingkai = requestAnimationFrame(jalan)
    })
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(bingkai) }
  }, [nilai])
  return <span ref={ref}>{n}</span>
}

export default function Landing({ topik, total }: { topik: Ringkas[]; total: number }) {
  const ref = useMuncul()
  const [tab, setTab] = useState(0)
  // -1 = belum dijalankan; selain itu jumlah baris yang sudah tampil.
  const [baris, setBaris] = useState(-1)
  const { perintah, keluaran } = TAB[tab]
  const berjalan = baris >= 0 && baris < keluaran.length
  useEffect(() => {
    if (!berjalan) return
    const jeda = setTimeout(() => setBaris((n) => n + 1), 320)
    return () => clearTimeout(jeda)
  }, [baris, berjalan])
  const jalankan = () => setBaris(matchMedia('(prefers-reduced-motion: reduce)').matches ? keluaran.length : 0)
  return (
    <div className="landing" ref={ref}>
      <div className="l-aurora" aria-hidden="true"><i /><i /><i /></div>
      <header className="l-nav l-lebar">
        <a className="l-merek" href="/"><img src={logo} alt="" width={36} height={36} />eloq siber</a>
        <nav aria-label="Menu utama">{MENU.map(([id, nama]) => <button key={id} onClick={() => gulirKe(id)}>{nama}</button>)}</nav>
        <a className="l-masuk" href="/beranda">Masuk Ruang Belajar</a>
      </header>
      <main>
        <section className="l-hero l-lebar">
          <div>
            <p className="l-badge">Platform Belajar Keamanan Siber &amp; AI</p>
            <h1>
              <span>Kuasai Fondasi </span>
              <span>Keamanan Siber </span>
              <span>Sebelum </span>
              <span>Mengandalkan AI.</span>
            </h1>
            <p className="l-sub">Dari investigasi OSINT, analisis kerentanan, hingga otomasi AI—dipelajari terstruktur lewat praktik nyata.</p>
            <div className="l-aksi">
              <a className="l-tombol l-utama" href="/beranda">Mulai Belajar Gratis</a>
              <a className="l-tombol l-garis" href="/alur-belajar">Lihat Alur Belajar</a>
            </div>
          </div>
          <div className="l-terminal" id="mini-lab">
            <div className="l-tab" role="group" aria-label="Pilih contoh">
              {TAB.map((t, i) => <button key={t.nama} aria-pressed={i === tab} onClick={() => { setTab(i); setBaris(-1) }}>{t.nama}</button>)}
            </div>
            <pre aria-live="polite">
              <b>$ {perintah}</b>
              {keluaran.slice(0, Math.max(baris, 0)).map((teks) => <span key={teks}>{teks}</span>)}
              {berjalan && <i aria-hidden>▍</i>}
            </pre>
            <div className="l-jalan">
              <button onClick={jalankan} disabled={berjalan}>Jalankan Perintah</button>
              <a href={'/topik/' + TAB[tab].topik}>Pelajari topiknya</a>
            </div>
          </div>
        </section>
        <section className="l-lebar" id="kurikulum">
          <h2>Peta Belajar</h2>
          <ul className="l-bento">
            {topik.map((t) => <li key={t.id} data-muncul><a className="l-kartu" href={'/topik/' + t.id}>
              <img src={`/gambar/topik/${GAMBAR[t.id]}.jpg`} alt="" loading="lazy" />
              <span className="l-kabut" aria-hidden="true" />
              <span className="l-teduh" aria-hidden="true" />
              <div className="l-isi"><small>{t.modul.length} modul</small><h3>{t.nama}</h3><p>{t.deskripsi}</p></div>
            </a></li>)}
          </ul>
        </section>
        <section className="l-lebar" id="keunggulan">
          <h2>Kenapa belajar di sini</h2>
          <ul className="l-unggul">
            <li className="l-kartu" data-muncul><h3><Angka nilai={total} /> Bagian Terstruktur</h3><p>Dibagi per topik dan modul, jadi kamu tahu harus lanjut ke mana.</p></li>
            <li className="l-kartu" data-muncul><h3>Lab &amp; Simulasi Praktis</h3><p>Berlatih di tempat legal. Jangan menguji sistem tanpa izin.</p></li>
            <li className="l-kartu" data-muncul><h3>Tanpa Login &amp; 100% Gratis</h3><p>Progres tersimpan di browser perangkatmu.</p></li>
          </ul>
        </section>
        <section className="l-cta l-lebar" data-muncul>
          <h2>Mulai dari bagian pertama.</h2>
          <a className="l-tombol" href="/beranda">Masuk Ruang Belajar</a>
        </section>
      </main>
      <footer className="l-lebar">
        <span>© 2027 eloq siber. Platform edukasi keamanan siber &amp; AI.</span>
        <a href="/beranda">Beranda belajar</a>
      </footer>
    </div>
  )
}
