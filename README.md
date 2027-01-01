# eloq siber

Web belajar keamanan siber. Materi diambil dari 6 buku AI Pentest karya Onno W. Purbo (CC BY 4.0).

- Topik = buku, Modul = bab, Bagian = subbab bernomor.
- Teks modul ada di Supabase, tabel `buku_bab` (alamat di `.env.production`).
- Daftar judul ada di `src/data/buku.json`, dibuat dengan `node scripts/impor-buku.mjs <folder-md>`.

## Menjalankan
`npm install`, lalu `npm run dev`.

## Online
Setiap push ke `main` otomatis terbit di GitHub Pages. Untuk Vercel, impor repo ini; `vercel.json` sudah mengatur rewrite.
