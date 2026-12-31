import { useEffect, useState } from 'react'
import HalamanBuku from './Buku'
import logo from './assets/logo.png'
import { GLOSARIUM, LAB } from './data/glosarium'
import type { Bidang, Pelajaran } from './data/tipe'

let MATERI: Bidang[] = []
let SEMUA: { p: Pelajaran; b: Bidang; i: Bidang['ilmu'][number] }[] = []

export function pasangMateri(data: Bidang[]) {
  MATERI = data
  SEMUA = data.flatMap((b) => b.ilmu.flatMap((i) => i.pelajaran.map((p) => ({ p, b, i }))))
}

function useSimpan<T>(kunci: string, awal: T) {
  const [nilai, set] = useState<T>(() => {
    try { const s = localStorage.getItem(kunci); return s ? (JSON.parse(s) as T) : awal } catch { return awal }
  })
  useEffect(() => { try { localStorage.setItem(kunci, JSON.stringify(nilai)) } catch { /* penyimpanan tidak tersedia */ } }, [kunci, nilai])
  return [nilai, set] as const
}

function useRute() {
  const baca = () => location.hash.slice(1) || 'dasbor'
  const [rute, set] = useState(baca)
  useEffect(() => {
    const ubah = () => { set(baca()); window.scrollTo(0, 0) }
    addEventListener('hashchange', ubah)
    return () => removeEventListener('hashchange', ubah)
  }, [])
  return rute
}

const MENU = [
  ['dasbor', 'Dasbor'],
  ['materi', 'Materi'],
  ['buku', 'Buku'],
  ['peta', 'Peta belajar'],
  ['lab', 'Lab latihan'],
  ['glosarium', 'Glosarium'],
] as const

export default function App() {
  const rute = useRute()
  const sistem = matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'
  const [tema, setTema] = useSimpan<string>('eloa-tema', sistem)
  const [selesai, setSelesai] = useSimpan<string[]>('eloa-selesai', [])
  const [catatan, setCatatan] = useSimpan<Record<string, string>>('eloa-catatan', {})

  useEffect(() => { document.documentElement.dataset.tema = tema }, [tema])

  const pelajaran = rute.startsWith('p-') ? SEMUA.find((x) => x.p.id === rute.slice(2)) : undefined
  const bidang = rute.startsWith('b-') ? MATERI.find((b) => b.id === rute.slice(2)) : undefined
  const aktif = rute.startsWith('buku-') ? 'buku' : pelajaran || bidang ? 'materi' : MENU.some(([id]) => id === rute) ? rute : 'dasbor'

  return (
    <div className="kerangka">
      <aside>
        <a className="merek" href="#dasbor">
          <img src={logo} alt="eloa" width={44} height={44} />
          <span>eloa <small>siber</small></span>
        </a>
        <nav aria-label="Menu utama">
          {MENU.map(([id, nama]) => (
            <a key={id} href={'#' + id} aria-current={aktif === id ? 'page' : undefined}>{nama}</a>
          ))}
        </nav>
        <button className="tema" onClick={() => setTema(tema === 'gelap' ? 'terang' : 'gelap')}>
          {tema === 'gelap' ? '☀ Mode terang' : '☾ Mode gelap'}
        </button>
      </aside>
      <main>
        {pelajaran ? (
          <Baca
            key={pelajaran.p.id}
            p={pelajaran.p}
            b={pelajaran.b}
            sudah={selesai.includes(pelajaran.p.id)}
            tandai={() => setSelesai((s) => (s.includes(pelajaran.p.id) ? s : [...s, pelajaran.p.id]))}
            catatan={catatan[pelajaran.p.id] ?? ''}
            tulis={(t) => setCatatan((c) => ({ ...c, [pelajaran.p.id]: t }))}
          />
        ) : bidang ? <HalamanBidang b={bidang} selesai={selesai} />
          : aktif === 'buku' ? <HalamanBuku rute={rute} />
          : aktif === 'materi' ? <Materi selesai={selesai} />
          : aktif === 'peta' ? <Peta selesai={selesai} />
          : aktif === 'lab' ? <Lab />
          : aktif === 'glosarium' ? <Glosarium />
          : <Dasbor selesai={selesai} />}
      </main>
    </div>
  )
}

const hitung = (b: Bidang, selesai: string[]) => {
  const ps = b.ilmu.flatMap((i) => i.pelajaran)
  return { jadi: ps.filter((p) => selesai.includes(p.id)).length, total: ps.length }
}

function Bar({ nilai, total, warna }: { nilai: number; total: number; warna: string }) {
  return (
    <div className={'bar ' + warna} role="progressbar" aria-valuenow={nilai} aria-valuemin={0} aria-valuemax={total}>
      <i style={{ width: `${total ? (nilai / total) * 100 : 0}%` }} />
    </div>
  )
}

function DaftarBidang({ selesai }: { selesai: string[] }) {
  return (
    <ul className="bidang">
      {MATERI.map((b) => {
        const h = hitung(b, selesai)
        return (
          <li key={b.id}>
            <a href={'#b-' + b.id} className={b.warna}>
              <strong>{b.nama}</strong>
              <span>{b.deskripsi}</span>
              <Bar nilai={h.jadi} total={h.total} warna={b.warna} />
              <em>{h.jadi} dari {h.total} pelajaran selesai</em>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

function Dasbor({ selesai }: { selesai: string[] }) {
  const lanjut = SEMUA.find((x) => !selesai.includes(x.p.id))
  const jadi = SEMUA.filter((x) => selesai.includes(x.p.id)).length
  return (
    <>
      <h1>Halo, mau belajar apa hari ini?</h1>
      <section className="lanjut">
        <div>
          {lanjut ? (
            <>
              <p>{jadi ? 'Lanjutkan belajar' : 'Mulai dari pelajaran pertama'}</p>
              <h2>{lanjut.p.judul}</h2>
              <p>{lanjut.b.nama}, sekitar {lanjut.p.menit} menit</p>
              <a className="tombol" href={'#p-' + lanjut.p.id}>Buka pelajaran</a>
            </>
          ) : (
            <><h2>Semua pelajaran selesai</h2><p>Lanjutkan dengan lab latihan.</p><a className="tombol" href="#lab">Buka lab</a></>
          )}
        </div>
        <dl>
          <div><dt>Selesai</dt><dd>{jadi}/{SEMUA.length}</dd></div>
          <div><dt>Menit belajar</dt><dd>{SEMUA.filter((x) => selesai.includes(x.p.id)).reduce((n, x) => n + x.p.menit, 0)}</dd></div>
        </dl>
      </section>
      <h2>Bidang ilmu</h2>
      <DaftarBidang selesai={selesai} />
    </>
  )
}

function Materi({ selesai }: { selesai: string[] }) {
  const [cari, setCari] = useState('')
  const q = cari.trim().toLowerCase()
  const hasil = SEMUA.filter((x) => (x.p.judul + ' ' + x.i.nama + ' ' + x.b.nama).toLowerCase().includes(q))
  return (
    <>
      <h1>Materi</h1>
      <input type="search" placeholder="Cari pelajaran, misalnya: linux" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari pelajaran" />
      {q ? (
        hasil.length ? (
          <ul className="baris">
            {hasil.map((x) => <li key={x.p.id}><a href={'#p-' + x.p.id}><span>{x.p.judul}</span><em>{x.b.nama}</em></a></li>)}
          </ul>
        ) : <p>Belum ada pelajaran dengan kata itu. Coba kata lain.</p>
      ) : <DaftarBidang selesai={selesai} />}
    </>
  )
}

function HalamanBidang({ b, selesai }: { b: Bidang; selesai: string[] }) {
  return (
    <>
      <a className="balik" href="#materi">← Semua bidang</a>
      <h1>{b.nama}</h1>
      <p className="pengantar">{b.deskripsi}</p>
      {b.ilmu.map((i) => (
        <section key={i.nama}>
          <h2>{i.nama}</h2>
          <ul className="baris">
            {i.pelajaran.map((p) => (
              <li key={p.id}>
                <a href={'#p-' + p.id}>
                  <span className={'titik ' + b.warna + (selesai.includes(p.id) ? ' penuh' : '')} aria-hidden />
                  <span>{p.judul}</span>
                  <em>{selesai.includes(p.id) ? 'Selesai' : p.menit + ' menit'}</em>
                </a>
              </li>
            ))}
            {i.segera?.map((s) => (
              <li key={s} className="nanti"><div><span className="titik" aria-hidden /><span>{s}</span><em>Segera</em></div></li>
            ))}
          </ul>
        </section>
      ))}
      {b.referensi.length > 0 && (
        <>
          <h2>Bacaan tambahan</h2>
          <ul className="tautan">
            {b.referensi.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.nama}</a></li>)}
          </ul>
        </>
      )}
    </>
  )
}

function Baca({ p, b, sudah, tandai, catatan, tulis }: { p: Pelajaran; b: Bidang; sudah: boolean; tandai: () => void; catatan: string; tulis: (t: string) => void }) {
  const [jawab, setJawab] = useState<Record<number, number>>({})
  const semuaBenar = p.kuis.every((s, n) => jawab[n] === s.benar)
  const urut = SEMUA.findIndex((x) => x.p.id === p.id)
  const berikut = SEMUA[urut + 1]
  return (
    <article>
      <a className="balik" href={'#b-' + b.id}>← {b.nama}</a>
      <h1>{p.judul}</h1>
      <p className="pengantar">Setelah ini kamu {p.tujuan.charAt(0).toLowerCase() + p.tujuan.slice(1)}</p>
      <blockquote className={b.warna}><strong>Bayangkan begini</strong>{p.analogi}</blockquote>
      {p.bagian.map((x) => (
        <section key={x.judul}>
          <h2>{x.judul}</h2>
          <p>{x.isi}</p>
          {x.daftar && <ul>{x.daftar.map((d) => <li key={d}>{d}</li>)}</ul>}
          {x.kode && <pre><code>{x.kode}</code></pre>}
        </section>
      ))}
      <h2>Giliranmu mencoba</h2>
      <p>{p.praktik}</p>
      <h2>Yang perlu diingat</h2>
      <ul>{p.ringkasan.map((r) => <li key={r}>{r}</li>)}</ul>
      <h2>Cek pemahaman</h2>
      {p.kuis.map((s, n) => (
        <fieldset key={s.tanya}>
          <legend>{s.tanya}</legend>
          {s.pilihan.map((o, k) => {
            const dipilih = jawab[n] === k
            return (
              <button key={o} aria-pressed={dipilih} className={dipilih ? (k === s.benar ? 'benar' : 'salah') : ''} onClick={() => setJawab({ ...jawab, [n]: k })}>
                {o}
              </button>
            )
          })}
          <p role="status">{jawab[n] === undefined ? '' : jawab[n] === s.benar ? 'Benar. ' + s.alasan : 'Belum tepat. Coba pilihan lain.'}</p>
        </fieldset>
      ))}
      <label className="catatan">
        Catatanmu
        <textarea rows={4} value={catatan} onChange={(e) => tulis(e.target.value)} placeholder="Tulis dengan kata-katamu sendiri. Tersimpan otomatis di perangkat ini." />
      </label>
      <div className="aksi">
        <button className="tombol" disabled={sudah || !semuaBenar} onClick={tandai}>
          {sudah ? 'Sudah selesai ✓' : semuaBenar ? 'Tandai selesai' : 'Jawab kuis untuk menyelesaikan'}
        </button>
        {berikut && <a href={'#p-' + berikut.p.id}>Berikutnya: {berikut.p.judul}</a>}
      </div>
    </article>
  )
}

const TAHAP = [
  ['Fondasi', 'Kenali konsep, aturan, dan cara jaringan bekerja.', ['dasar', 'jaringan']],
  ['Bekal teknis', 'Kuasai terminal dan sedikit pemrograman.', ['linux', 'pemrograman']],
  ['Pilih arah', 'Bertahan atau menguji serang. Cicipi keduanya.', ['blue', 'red']],
  ['Gabungkan', 'Kolaborasi, otomasi, dan alat bantu.', ['purple', 'tools']],
] as const

function Peta({ selesai }: { selesai: string[] }) {
  return (
    <>
      <h1>Peta belajar</h1>
      <p className="pengantar">Urutan yang disarankan. Kamu boleh loncat, tetapi fondasi membuat sisanya jauh lebih mudah.</p>
      <ol className="peta">
        {TAHAP.map(([nama, ket, ids]) => (
          <li key={nama}>
            <h2>{nama}</h2>
            <p>{ket}</p>
            {ids.map((id) => {
              const b = MATERI.find((x) => x.id === id)!
              const h = hitung(b, selesai)
              return <a key={id} className={'chip ' + b.warna} href={'#b-' + id}>{b.nama} ({h.jadi}/{h.total})</a>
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
      <h1>Lab latihan</h1>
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
      <h1>Glosarium</h1>
      <input type="search" placeholder="Cari istilah" aria-label="Cari istilah" value={cari} onChange={(e) => setCari(e.target.value)} />
      {hasil.length ? <dl className="istilah">{hasil.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : <p>Istilah belum ada.</p>}
    </>
  )
}
