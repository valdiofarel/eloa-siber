// Satu-satunya pintu data untuk tampilan.
// Bila .env diisi, data dibaca dari Supabase; kalau gagal, pakai materi bawaan.
import { BIDANG } from './materi'
import type { Bidang } from './tipe'

async function baca(jalur: string) {
  const r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/${jalur}`, {
    headers: { apikey: import.meta.env.VITE_SUPABASE_KEY },
    signal: AbortSignal.timeout(5000),
  })
  if (!r.ok) throw new Error('gagal memuat')
  return r.json()
}

export async function ambilMateri(): Promise<Bidang[]> {
  if (!import.meta.env.VITE_SUPABASE_URL) return BIDANG
  try {
    const data = await baca('bidang?select=*,ilmu(*,pelajaran(*))&order=urutan&ilmu.order=urutan&ilmu.pelajaran.order=urutan')
    if (!data.length) return BIDANG
    return data.map((b: any) => ({
      ...b,
      ilmu: b.ilmu.map((i: any) => ({
        nama: i.nama,
        segera: i.segera,
        pelajaran: i.pelajaran.map((p: any) => ({ id: p.id, judul: p.judul, menit: p.menit, ...p.konten })),
      })),
    }))
  } catch {
    return BIDANG
  }
}

// Teks bab buku: dari Supabase; bila belum diimpor, dari file di public/buku.
export async function ambilIsiBab(id: string): Promise<string> {
  if (import.meta.env.VITE_SUPABASE_URL) {
    try {
      const data = await baca(`buku_bab?select=isi&id=eq.${encodeURIComponent(id)}`)
      if (data.length) return data[0].isi
    } catch {
      /* lanjut ke file lokal */
    }
  }
  const r = await fetch(`./buku/${id}.json`)
  if (!r.ok) throw new Error('gagal memuat')
  return (await r.json()).isi
}
