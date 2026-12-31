# eloa siber

## Menjalankan di laptop
1. Pasang Node.js versi LTS (nodejs.org).
2. Ekstrak zip, buka foldernya di VS Code, buka Terminal.
3. `npm install` lalu `npm run dev`, buka alamat yang muncul.

## Menambah materi
Edit `src/data/materi.ts`. Tiru bentuk pelajaran yang sudah ada.

## Database
Tabel dan 13 pelajaran sudah ada di Supabase (project eloa-siber). Alamat dan publishable key ada di `.env.production`.
Teks buku: Table Editor > buku_bab > Import data > `supabase/buku_bab.csv`.

## Online
`npm run build` menghasilkan `dist/index.html`, bisa di-host di GitHub Pages atau Cloudflare Pages.

## Buku
Teks buku ada di `public/buku/`; setelah CSV diimpor, dibaca dari Supabase.
