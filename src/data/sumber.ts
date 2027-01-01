// Satu-satunya pintu data: teks modul dari Supabase, cadangannya file di public/buku.
async function baca(jalur: string) {
  const r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/${jalur}`, {
    headers: { apikey: import.meta.env.VITE_SUPABASE_KEY },
    signal: AbortSignal.timeout(5000),
  })
  if (!r.ok) throw new Error('gagal memuat')
  return r.json()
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
