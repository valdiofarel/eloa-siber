// SEMUA ISI MATERI ADA DI SINI (terpisah dari tampilan).
// Nanti saat pindah ke database, cukup ganti sumber datanya di src/data/sumber.ts.
import type { Bidang } from './tipe'


export const BIDANG: Bidang[] = [
  {
    id: 'dasar',
    nama: 'Dasar Keamanan Siber',
    warna: 'kuning',
    deskripsi: 'Mulai dari sini. Apa yang dilindungi, dari siapa, dan aturan mainnya.',
    referensi: [],
    ilmu: [
      {
        nama: 'Konsep inti',
        pelajaran: [
          {
            id: 'cia-triad',
            judul: 'CIA Triad: tiga hal yang dijaga',
            menit: 7,
            tujuan: 'Bisa menentukan aspek keamanan mana yang dilanggar pada sebuah insiden.',
            analogi: 'Bayangkan rapor sekolah. Hanya kamu dan orang tua yang boleh lihat, nilainya tidak boleh diubah diam-diam, dan harus bisa diambil saat dibutuhkan.',
            bagian: [
              {
                judul: 'Tiga pilar',
                isi: 'Hampir semua pekerjaan keamanan bertujuan menjaga satu atau lebih dari tiga hal ini.',
                daftar: [
                  'Confidentiality (kerahasiaan): data hanya dibaca yang berhak. Alatnya: enkripsi, hak akses.',
                  'Integrity (keutuhan): data tidak diubah tanpa izin. Alatnya: hash, tanda tangan digital.',
                  'Availability (ketersediaan): layanan bisa dipakai saat dibutuhkan. Alatnya: backup, server cadangan.',
                ],
              },
              {
                judul: 'Cara berpikirnya',
                isi: 'Saat ada insiden, tanyakan: apa yang bocor, apa yang berubah, apa yang mati? Satu serangan bisa kena ketiganya. Ransomware modern mencuri data (C), mengenkripsinya (A), dan bisa merusak isinya (I).',
              },
            ],
            praktik: 'Pilih satu aplikasi yang kamu pakai setiap hari. Tulis satu contoh kejadian yang melanggar C, I, dan A di aplikasi itu.',
            ringkasan: ['C = siapa yang boleh baca', 'I = apakah masih asli', 'A = bisa dipakai atau tidak'],
            kuis: [
              { tanya: 'Website kampus down saat pengisian KRS. Yang terganggu?', pilihan: ['Confidentiality', 'Integrity', 'Availability'], benar: 2, alasan: 'Layanan tidak bisa dipakai saat dibutuhkan.' },
              { tanya: 'Nilai di database diubah oleh orang tanpa izin. Yang dilanggar?', pilihan: ['Integrity', 'Availability', 'Tidak ada'], benar: 0, alasan: 'Keaslian data berubah.' },
            ],
          },
          {
            id: 'etika-hukum',
            judul: 'Etika dan hukum: izin dulu, baru uji',
            menit: 6,
            tujuan: 'Tahu batas antara belajar yang legal dan tindakan yang bisa dipidana.',
            analogi: 'Tukang kunci boleh membongkar pintu kalau pemilik rumah memintanya. Tanpa izin, caranya sama tetapi namanya pembobolan.',
            bagian: [
              {
                judul: 'Aturan yang tidak boleh ditawar',
                isi: 'Di Indonesia, mengakses sistem orang lain tanpa hak diatur dan diancam pidana dalam UU ITE. Niat "cuma ngetes" bukan izin.',
                daftar: [
                  'Uji hanya sistem milikmu sendiri, lab latihan, atau target yang memberi izin tertulis.',
                  'Patuhi scope: alamat, waktu, dan teknik yang disepakati.',
                  'Temukan celah di luar scope? Laporkan, jangan diteruskan.',
                  'Data pribadi yang tak sengaja terlihat tidak boleh disalin atau disebar.',
                ],
              },
            ],
            praktik: 'Buka halaman program bug bounty mana pun, lalu cari bagian "scope" dan "out of scope". Catat perbedaannya.',
            ringkasan: ['Izin tertulis sebelum menguji', 'Scope adalah pagar', 'Lapor secara bertanggung jawab'],
            kuis: [
              { tanya: 'Kamu menemukan form login situs toko yang tampak lemah. Langkah yang benar?', pilihan: ['Coba tebak password untuk membuktikan', 'Jangan diuji; hubungi pemiliknya jika ingin melapor', 'Posting di grup'], benar: 1, alasan: 'Tanpa izin, mencoba masuk sudah termasuk akses tanpa hak.' },
            ],
          },
          {
            id: 'password-mfa',
            judul: 'Password, hash, dan MFA',
            menit: 8,
            tujuan: 'Paham kenapa password disimpan sebagai hash dan kenapa MFA penting.',
            analogi: 'Hash seperti jus buah: dari buah jadi jus itu mudah, dari jus kembali jadi buah praktis mustahil.',
            bagian: [
              {
                judul: 'Hash bukan enkripsi',
                isi: 'Enkripsi bisa dibuka dengan kunci. Hash satu arah. Server yang baik menyimpan hash, ditambah salt (nilai acak) agar password sama tidak menghasilkan hash sama. Untuk password, pakai algoritma yang sengaja lambat seperti Argon2 atau bcrypt, bukan MD5.',
              },
              {
                judul: 'Pertahananmu sendiri',
                isi: 'Password yang dipakai ulang adalah risiko terbesar: satu situs bocor, akun lain ikut terbuka.',
                daftar: ['Panjang lebih penting daripada rumit', 'Satu akun satu password, simpan di password manager', 'Aktifkan MFA; aplikasi authenticator atau passkey lebih kuat daripada SMS'],
              },
            ],
            praktik: 'Aktifkan MFA di email utama dan akun GitHub kamu hari ini.',
            ringkasan: ['Hash satu arah', 'Salt mencegah hash kembar', 'MFA menahan pencurian password'],
            kuis: [
              { tanya: 'Fungsi salt adalah…', pilihan: ['Mempercepat login', 'Membuat hash password yang sama menjadi berbeda', 'Mengembalikan password asli'], benar: 1, alasan: 'Salt acak per pengguna menggagalkan tabel hash siap pakai.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'linux',
    nama: 'Linux',
    warna: 'hijau',
    deskripsi: 'Sistem operasi yang dipakai hampir semua server dan lab keamanan.',
    referensi: [],
    ilmu: [
      {
        nama: 'Dasar terminal',
        pelajaran: [
          {
            id: 'navigasi-linux',
            judul: 'Berpindah dan melihat isi folder',
            menit: 8,
            tujuan: 'Nyaman bergerak di terminal tanpa klik.',
            analogi: 'Terminal seperti chat dengan komputer: kamu mengetik perintah, dia menjawab.',
            bagian: [
              { judul: 'Empat perintah pertama', isi: 'Ketik satu per satu dan baca hasilnya.', kode: 'pwd          # kamu sedang di mana\nls -la       # isi folder, termasuk file tersembunyi\ncd /var/log  # pindah folder\ncd ~         # pulang ke home' },
              { judul: 'Saat lupa', isi: 'Gunakan man untuk membaca manual. Tekan q untuk keluar.', kode: 'man ls' },
            ],
            praktik: 'Buat folder latihan, masuk ke dalamnya, buat file kosong, lalu lihat: mkdir latihan && cd latihan && touch a.txt && ls -l',
            ringkasan: ['pwd posisi', 'ls isi', 'cd pindah', 'man bantuan'],
            kuis: [{ tanya: 'Perintah untuk melihat file tersembunyi?', pilihan: ['ls', 'ls -a', 'pwd'], benar: 1, alasan: 'Opsi -a menampilkan file berawalan titik.' }],
          },
          {
            id: 'permission-linux',
            judul: 'Hak akses file (chmod)',
            menit: 9,
            tujuan: 'Bisa membaca dan mengatur rwx.',
            analogi: 'Setiap file punya tiga pintu: pemilik, grup, dan orang lain. Tiap pintu punya kunci baca, tulis, jalankan.',
            bagian: [
              { judul: 'Membaca ls -l', isi: '-rwxr-x--- artinya pemilik boleh baca-tulis-jalankan, grup boleh baca-jalankan, lainnya tidak boleh apa-apa.' },
              { judul: 'Angka oktal', isi: 'r = 4, w = 2, x = 1. Jumlahkan untuk tiap pintu.', kode: 'chmod 750 skrip.sh   # rwx r-x ---\nchmod 600 kunci.key  # hanya pemilik' },
              { judul: 'Sudut pandang keamanan', isi: 'chmod 777 berarti siapa pun boleh mengubah file. Itu temuan klasik saat audit server.' },
            ],
            praktik: 'Buat skrip kecil, coba jalankan sebelum dan sesudah chmod +x.',
            ringkasan: ['4 baca, 2 tulis, 1 jalankan', 'Berikan hak sekecil mungkin'],
            kuis: [{ tanya: 'chmod 640 berarti grup boleh…', pilihan: ['Baca saja', 'Baca dan tulis', 'Semua'], benar: 0, alasan: 'Angka tengah 4 = hanya baca.' }],
          },
        ],
        segera: ['User dan group', 'Proses dan service', 'Bash scripting'],
      },
    ],
  },
  {
    id: 'jaringan',
    nama: 'Jaringan',
    warna: 'biru',
    deskripsi: 'Alamat, port, dan protokol: jalan yang dilalui semua serangan dan pertahanan.',
    referensi: [],
    ilmu: [
      {
        nama: 'Fondasi jaringan',
        pelajaran: [
          {
            id: 'ip-port',
            judul: 'IP, port, dan protokol',
            menit: 8,
            tujuan: 'Tahu bagaimana data menemukan aplikasi yang tepat.',
            analogi: 'IP adalah alamat gedung, port adalah nomor kamar, protokol adalah bahasa yang dipakai di kamar itu.',
            bagian: [
              { judul: 'Port yang wajib hafal', isi: 'Mulai dari yang paling sering ditemui.', daftar: ['22 SSH (remote terminal)', '53 DNS (nama domain ke IP)', '80 HTTP (web tanpa enkripsi)', '443 HTTPS (web terenkripsi)', '3389 RDP (remote desktop Windows)'] },
              { judul: 'TCP dan UDP', isi: 'TCP memastikan data sampai dan berurutan lewat three-way handshake (SYN, SYN-ACK, ACK). UDP langsung kirim tanpa jaminan, cocok untuk suara dan video.' },
            ],
            praktik: 'Lihat port yang sedang terbuka di komputermu sendiri: di Linux ss -tuln, di Windows netstat -an.',
            ringkasan: ['IP mencari mesin', 'Port mencari layanan', 'Port terbuka yang tak perlu sebaiknya ditutup'],
            kuis: [
              { tanya: 'Port bawaan HTTPS?', pilihan: ['80', '22', '443'], benar: 2, alasan: '80 untuk HTTP, 22 untuk SSH.' },
              { tanya: 'Urutan three-way handshake?', pilihan: ['SYN, SYN-ACK, ACK', 'ACK, SYN, FIN', 'SYN, ACK, FIN'], benar: 0, alasan: 'Koneksi TCP dibuka dengan urutan ini.' },
            ],
          },
        ],
        segera: ['Model OSI dan TCP/IP', 'Subnetting', 'Membaca paket dengan Wireshark'],
      },
    ],
  },
  {
    id: 'pemrograman',
    nama: 'Pemrograman',
    warna: 'kuning',
    deskripsi: 'Menulis alat bantu sendiri, bukan hanya memakai alat orang lain.',
    referensi: [],
    ilmu: [
      {
        nama: 'Python untuk keamanan',
        pelajaran: [
          {
            id: 'python-hash',
            judul: 'Cek keutuhan file dengan Python',
            menit: 10,
            tujuan: 'Membuat alat kecil untuk memeriksa apakah file berubah.',
            analogi: 'Hash adalah sidik jari file. Satu huruf berubah, sidik jarinya berubah total.',
            bagian: [
              { judul: 'Kodenya', isi: 'Simpan sebagai cek.py. File dibaca per potongan agar hemat memori.', kode: 'import hashlib, sys\n\ndef sidik_jari(path):\n    h = hashlib.sha256()\n    with open(path, "rb") as f:\n        for potongan in iter(lambda: f.read(65536), b""):\n            h.update(potongan)\n    return h.hexdigest()\n\nprint(sidik_jari(sys.argv[1]))' },
              { judul: 'Kegunaan nyata', isi: 'Membandingkan hash unduhan dengan hash resmi dari pembuat software, atau mendeteksi file sistem yang diubah.' },
            ],
            praktik: 'Jalankan python cek.py catatan.txt, ubah satu huruf, jalankan lagi, bandingkan.',
            ringkasan: ['SHA-256 untuk keutuhan', 'Beda sedikit, hash beda total'],
            kuis: [{ tanya: 'Hash berubah total padahal hanya satu huruf diubah. Itu…', pilihan: ['Bug', 'Sifat fungsi hash yang diharapkan', 'File rusak'], benar: 1, alasan: 'Disebut efek avalanche.' }],
          },
        ],
        segera: ['Parsing log', 'Request HTTP', 'Otomasi laporan'],
      },
    ],
  },
  {
    id: 'blue',
    nama: 'Blue Team (Pertahanan)',
    warna: 'biru',
    deskripsi: 'Mendeteksi, menganalisis, dan menghentikan serangan.',
    referensi: [],
    ilmu: [
      {
        nama: 'Monitoring dan respons insiden',
        pelajaran: [
          {
            id: 'baca-log',
            judul: 'Membaca log untuk menemukan brute force',
            menit: 9,
            tujuan: 'Mengenali pola percobaan login berulang.',
            analogi: 'Log adalah rekaman CCTV dalam bentuk tulisan.',
            bagian: [
              { judul: 'Contoh log SSH (data contoh)', isi: 'Perhatikan alamat yang sama gagal berkali-kali dalam hitungan detik, lalu berhasil.', kode: 'Failed password for admin from 203.0.113.9  02:14:01\nFailed password for admin from 203.0.113.9  02:14:02\nFailed password for admin from 203.0.113.9  02:14:03\nAccepted password for admin from 203.0.113.9 02:14:09' },
              { judul: 'Hitung per sumber', isi: 'Di server milikmu, satu baris ini merangkum IP yang paling sering gagal.', kode: "grep 'Failed password' /var/log/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -nr" },
              { judul: 'Respons', isi: 'Blokir sumbernya, ganti password, periksa apa yang dilakukan setelah login berhasil, lalu matikan login password dan pakai SSH key.' },
            ],
            praktik: 'Salin contoh log ke file, lalu hitung baris "Failed" dengan grep -c.',
            ringkasan: ['Banyak gagal lalu sukses = darurat', 'Cegah dengan SSH key, MFA, dan pembatasan percobaan'],
            kuis: [{ tanya: 'Baris mana yang paling mengkhawatirkan pada contoh?', pilihan: ['Failed pertama', 'Accepted setelah banyak Failed', 'Tidak ada'], benar: 1, alasan: 'Artinya penyerang kemungkinan sudah masuk.' }],
          },
          {
            id: 'siklus-insiden',
            judul: 'Langkah menangani insiden',
            menit: 6,
            tujuan: 'Tahu apa yang dilakukan saat sesuatu terjadi, tanpa panik.',
            analogi: 'Seperti memadamkan kebakaran: ada prosedur yang dilatih sebelum apinya muncul.',
            bagian: [{ judul: 'Siklus', isi: 'Model yang umum diajarkan:', daftar: ['Persiapan: backup, kontak, alat', 'Deteksi dan analisis: benarkah ini insiden?', 'Penahanan: isolasi mesin agar tidak menyebar', 'Pemberantasan: buang penyebabnya', 'Pemulihan: hidupkan lagi dengan pemantauan', 'Evaluasi: apa yang harus diperbaiki'] }],
            praktik: 'Tulis rencana 6 langkah bila akun media sosialmu diambil alih.',
            ringkasan: ['Tahan dulu, baru bersihkan', 'Selalu dokumentasikan'],
            kuis: [{ tanya: 'Laptop terindikasi malware. Langkah penahanan?', pilihan: ['Putuskan dari jaringan', 'Langsung format', 'Abaikan'], benar: 0, alasan: 'Isolasi mencegah penyebaran dan menjaga bukti.' }],
          },
        ],
        segera: ['SIEM', 'Hardening server', 'Forensik dasar'],
      },
    ],
  },
  {
    id: 'red',
    nama: 'Red Team (Uji Serang Etis)',
    warna: 'oranye',
    deskripsi: 'Berpikir seperti penyerang di lab berizin agar bisa menutup celahnya.',
    referensi: [],
    ilmu: [
      {
        nama: 'Metodologi pentest',
        pelajaran: [
          {
            id: 'fase-pentest',
            judul: 'Lima fase penetration testing',
            menit: 7,
            tujuan: 'Paham alur kerja pentest dari izin sampai laporan.',
            analogi: 'Seperti dokter: wawancara, periksa, diagnosis, baru menulis resep. Laporan adalah resepnya.',
            bagian: [{ judul: 'Alur', isi: 'Semua fase terjadi di dalam scope yang disetujui.', daftar: ['Perencanaan: izin dan batasan', 'Pengintaian: kumpulkan informasi', 'Pemindaian: temukan layanan dan versinya', 'Eksploitasi terkendali: buktikan dampak seperlunya', 'Pelaporan: risiko, bukti, cara memperbaiki'] }],
            praktik: 'Kerjakan satu room pemula di TryHackMe, lalu tulis laporan setengah halaman.',
            ringkasan: ['Izin di awal, laporan di akhir', 'Tujuannya perbaikan'],
            kuis: [{ tanya: 'Hasil paling penting dari pentest?', pilihan: ['Akses admin', 'Laporan yang bisa ditindaklanjuti', 'Screenshot sebanyak-banyaknya'], benar: 1, alasan: 'Pemilik sistem perlu tahu cara memperbaiki.' }],
          },
          {
            id: 'sql-injection',
            judul: 'SQL injection dan cara mencegahnya',
            menit: 10,
            tujuan: 'Mengenali kode rentan dan memperbaikinya.',
            analogi: 'Kamu minta kasir membacakan catatanmu, tetapi catatan itu berisi perintah baru dan dia menjalankannya.',
            bagian: [
              { judul: 'Akar masalah', isi: 'Input pengguna ditempel langsung ke perintah SQL, sehingga data dianggap sebagai perintah.', kode: '// RENTAN\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'")' },
              { judul: 'Perbaikan', isi: 'Pakai parameterized query. Database menerima perintah dan data secara terpisah.', kode: '// AMAN\ndb.query("SELECT * FROM users WHERE email = $1", [email])' },
            ],
            praktik: 'Cari tugas database lamamu. Adakah query yang dibuat dengan menyambung teks? Ubah ke parameter. Untuk latihan serang, gunakan hanya DVWA di komputer sendiri.',
            ringkasan: ['Jangan sambung input ke SQL', 'Parameterized query', 'Hak akun database sekecil mungkin'],
            kuis: [{ tanya: 'Pencegahan utama SQL injection?', pilihan: ['Menyembunyikan tombol', 'Parameterized query', 'Password panjang'], benar: 1, alasan: 'Memisahkan data dari perintah.' }],
          },
        ],
        segera: ['Reconnaissance dan Nmap di lab', 'XSS', 'Privilege escalation'],
      },
    ],
  },
  {
    id: 'purple',
    nama: 'Purple Team',
    warna: 'hijau',
    deskripsi: 'Red dan Blue bekerja bersama untuk menguji apakah pertahanan benar-benar mendeteksi.',
    referensi: [],
    ilmu: [
      {
        nama: 'Kolaborasi serang dan bertahan',
        pelajaran: [
          {
            id: 'mitre-attack',
            judul: 'MITRE ATT&CK sebagai bahasa bersama',
            menit: 6,
            tujuan: 'Memetakan teknik serangan ke cara mendeteksinya.',
            analogi: 'Seperti kamus: Red dan Blue menyebut hal yang sama dengan istilah yang sama.',
            bagian: [{ judul: 'Tactic dan technique', isi: 'Tactic adalah tujuan penyerang (misalnya Credential Access). Technique adalah caranya (misalnya Brute Force, T1110). Latihan purple: jalankan satu teknik di lab, cek apakah muncul di log, perbaiki aturan deteksi, ulangi.' }],
            praktik: 'Buka attack.mitre.org, cari T1110, baca bagian Detection dan Mitigation.',
            ringkasan: ['Tactic = tujuan', 'Technique = cara', 'Ukur deteksi, jangan menebak'],
            kuis: [{ tanya: '"Brute Force" dalam ATT&CK adalah…', pilihan: ['Tactic', 'Technique', 'Alat'], benar: 1, alasan: 'Ia cara mencapai tactic Credential Access.' }],
          },
        ],
      },
    ],
  },
  {
    id: 'tools',
    nama: 'Tools, OSINT, dan AI',
    warna: 'oranye',
    deskripsi: 'Alat bantu analisis, pencarian informasi terbuka, otomasi, dan AI.',
    referensi: [],
    ilmu: [
      {
        nama: 'OSINT',
        pelajaran: [
          {
            id: 'osint-diri',
            judul: 'OSINT: cek jejak digitalmu sendiri',
            menit: 7,
            tujuan: 'Tahu informasi apa tentangmu yang bisa dilihat publik.',
            analogi: 'Berdiri di depan rumah sendiri dan melihat apa yang tampak dari jalan.',
            bagian: [{ judul: 'Apa itu OSINT', isi: 'Mengumpulkan informasi dari sumber terbuka. Latihan yang aman adalah dengan dirimu sendiri sebagai target; jangan menyusun profil orang lain.', daftar: ['Cari nama dan username kamu di mesin pencari', 'Periksa apa yang publik di media sosial', 'Cek apakah emailmu pernah bocor di haveibeenpwned.com'] }],
            praktik: 'Tutup atau kunci satu informasi yang ternyata tidak perlu publik.',
            ringkasan: ['Sumber terbuka tetap ada etikanya', 'Kurangi jejak yang tidak perlu'],
            kuis: [{ tanya: 'Target latihan OSINT yang tepat?', pilihan: ['Teman sekelas', 'Diri sendiri', 'Dosen'], benar: 1, alasan: 'Tidak melanggar privasi orang lain.' }],
          },
        ],
        segera: ['Maltego', 'Vulnerability analysis', 'Workflow N8N', 'MCP dan AI pentest'],
      },
    ],
  },
]
