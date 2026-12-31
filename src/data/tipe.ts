export type Warna = 'kuning' | 'biru' | 'hijau' | 'oranye'

export type Soal = { tanya: string; pilihan: string[]; benar: number; alasan: string }

export type Pelajaran = {
  id: string
  judul: string
  menit: number
  tujuan: string
  analogi: string
  bagian: { judul: string; isi: string; daftar?: string[]; kode?: string }[]
  praktik: string
  ringkasan: string[]
  kuis: Soal[]
}

export type Ilmu = { nama: string; pelajaran: Pelajaran[]; segera?: string[] }

export type Bidang = {
  id: string
  nama: string
  warna: Warna
  deskripsi: string
  referensi: { nama: string; url: string }[]
  ilmu: Ilmu[]
}
