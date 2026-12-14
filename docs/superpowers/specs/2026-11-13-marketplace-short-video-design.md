# EVICOMP — Editing Video Composite — Dokumen Desain

**Nama kerja:** EVICOMP — Editing Video Composite
**Tanggal:** 13 November 2026
**Status:** **disetujui Operator** — 13 November 2026
**Ditulis oleh:** Lian

---

## 1. Apa yang sedang dibangun

Sebuah pasar tempat orang bisa menemukan pembuat short video, bicara langsung
dengan mereka, menyepakati harga, dan mengawal pekerjaan sampai selesai — semua
di dalam satu situs.

Dua pihak bertemu di sini. Di satu sisi ada **pembuat jasa**: editor, animator,
kreator UGC, orang yang bisa memotong podcast jadi klip. Di sisi lain ada
**customer**: pemilik brand kecil, admin media sosial, panitia acara, siapa pun
yang butuh video pendek dan tidak tahu harus menghubungi siapa. Pembuat jasa
memasang portofolio dan layanan. Customer datang, melihat hasil kerja orang,
lalu memulai percakapan.

Kalau hanya sampai di situ, situs ini cuma direktori. Yang membuatnya berbeda
adalah **posisi platform sebagai pihak ketiga**: platform tidak memegang uang,
tapi memegang bukti. Kesepakatan yang tertulis, percakapan yang tersimpan,
status pekerjaan yang tidak bisa diubah diam-diam, berkas hasil kerja yang
tercatat kapan dan oleh siapa dikirim, dan rekam jejak kedua pihak yang bisa
dibaca sebelum orang memutuskan percaya.

Kalau terjadi penipuan, yang ada bukan cerita dari ingatan. Yang ada adalah
jejak. Itu yang dijual platform ini, dan itu yang membuatnya layak ada.

---

## 2. Masalah yang diselesaikan

Mencari pembuat video hari ini berarti masuk ke grup Facebook, membaca
komentar "minat, cek DM", lalu bertransaksi lewat WhatsApp dengan orang yang
tidak dikenal. Tidak ada portofolio yang bisa dipercaya, tidak ada harga yang
bisa dibandingkan, tidak ada catatan apa yang pernah disepakati, dan tidak ada
tempat mengadu ketika hasilnya tidak datang.

Yang mahal bukan videonya. Yang mahal adalah **ketidakpastian sebelum dan
sesudah membayar**. Desain ini dibangun untuk menutup ketidakpastian itu, bukan
untuk menjual video.

---

## 3. Sasaran

1. Pembuat jasa bisa mendaftar, diverifikasi, dan menerima permintaan pertama
   tanpa menghubungi siapa pun lewat jalur pribadi.
2. Customer bisa menemukan pembuat jasa lewat kategori, membaca portofolio dan
   rekam jejaknya, lalu memulai percakapan dalam satu klik.
3. Harga disepakati lewat penawaran tertulis, bukan tebakan — sehingga tidak
   ada lagi "katanya segini" di kemudian hari.
4. Setiap order punya status yang jelas dan riwayat perubahan yang menyebut
   siapa, kapan, dan dari status apa ke apa.
5. Pembayaran di luar platform tercatat dengan bukti unggahan, dan pembuat jasa
   mengonfirmasi penerimaannya.
6. Hasil kerja diserahkan lewat platform, sehingga ada bukti berkas apa yang
   dikirim dan kapan.
7. Sengketa bisa dilaporkan kedua pihak, dan admin bisa menengahi dengan seluruh
   riwayat terbaca di satu layar.
8. Super admin bisa mengelola admin, kategori, dan pengaturan situs tanpa
   menyentuh kode.

## 4. Bukan sasaran

- Memegang dana. Tidak ada escrow, tidak ada dompet, tidak ada pencairan.
  Operator memilih ini secara sadar; konsekuensinya dijabarkan di bagian 6.
- Pembayaran otomatis lewat payment gateway. Bukti transfer diunggah manual.
- Aplikasi mobile native. Web responsif saja.
- Panggilan video atau suara.
- Rekomendasi berbasis mesin. Urutan katalog memakai aturan sederhana.
- Multi-bahasa. Bahasa Indonesia dulu; struktur disiapkan untuk ditambah nanti.
- Biaya keanggotaan atau komisi. Kalau nanti diperlukan, itu proyek terpisah.

## 5. Anti-sasaran — gagal walaupun secara teknis berjalan

Ini daftar hal yang membuat proyek dianggap tidak berhasil meskipun semua fitur
ada dan semua tes hijau.

- **Pembuat jasa tak terverifikasi bisa langsung menerima order.** Tanpa escrow,
  verifikasi adalah satu-satunya penjaga. Melewatinya membuat situs ini mesin
  penipuan yang rapi.
- **Percakapan pindah ke WhatsApp sebelum kesepakatan tercatat.** Kalau chat di
  dalam situs lebih repot daripada chat di luar, orang akan keluar, dan seluruh
  bukti hilang bersama mereka.
- **Status order bisa berubah tanpa jejak.** Membuat sengketa mustahil diperiksa,
  dan membuat seluruh janji "bisa dilacak" jadi kosong.
- **Customer tidak bisa melihat riwayat pembuat jasa sebelum memulai.** Order
  selesai, sengketa yang pernah kalah, pembatalan — semuanya harus terbaca
  sebelum orang menaruh uang.
- **Admin kewalahan.** Antrean verifikasi dan laporan sengketa tanpa alat
  penyaring akan menumpuk dalam sebulan, dan situsnya berhenti dijaga.

---

## 6. Batasan yang mengikat

**Tumpukan.** Laravel 12 sebagai API murni, React sebagai frontend, satu repo.
Diputuskan Operator, tidak dibuka lagi.

**Lingkungan.** Lokal: Laragon, PHP 8.3.20, Node 22.13.1, MySQL 8. Produksi:
VPS yang sudah berjalan (Ubuntu, nginx, PHP 8.5, MariaDB), satu domain, satu
deploy.

**Tanpa escrow — dan apa artinya.** Uang berpindah langsung dari customer ke
pembuat jasa. Platform tidak bisa membalikkan transfer, tidak bisa menahan dana,
tidak bisa mengembalikan uang. Karena itu:

- Verifikasi identitas pembuat jasa wajib sebelum bisa menerima order.
- Rekam jejak wajib terbaca publik: berapa order selesai, berapa sengketa,
  berapa yang kalah.
- Platform tidak menjanjikan uang kembali. Platform menjanjikan **bukti yang
  cukup untuk menindak**, dan itu yang ditulis di halaman cara kerja — bukan
  janji perlindungan yang tidak bisa ditepati.

**Berkas.** Video berat. Portofolio tidak diunggah: pembuat jasa menempel tautan
(YouTube, Vimeo, TikTok, Drive) plus gambar sampul. Yang benar-benar masuk ke
server hanya bukti transfer, berkas hasil kerja, lampiran sengketa, lampiran
chat, avatar, dan sampul. Batas ukuran ditegakkan di server.

**Penyimpanan.** Disk lokal dulu, tapi semua akses lewat satu lapisan abstraksi
supaya pindah ke object storage (S3/R2) nanti tidak membongkar kode.

---

## 7. Tiga pendekatan, satu dipilih

**A — Satu repo, dua bagian. Dipilih.**
Laravel menyajikan `/api/v1/*`. React dibangun jadi berkas statis dan disajikan
nginx di `/`. Autentikasi memakai cookie Sanctum stateful, jadi tidak ada token
yang disimpan di browser. Satu domain, satu deploy, satu paket. Pola ini sudah
terbukti di proyek sebelumnya di mesin ini. Biayanya: dua proses saat
pengembangan, dan disiplin menaruh logika bisnis di Action, bukan di controller.

**B — Inertia + React. Ditolak.**
React tanpa API. Paling cepat jadi, paling sedikit kode, tapi menyalahi
permintaan backend dan frontend terpisah, dan menutup jalan ke aplikasi mobile
nanti tanpa membongkar ulang.

**C — Dua repo, frontend di Vercel. Ditolak.**
Laravel di VPS, React di Vercel. Terlihat modern, tapi menambah dua tempat
deploy, CORS, dua tagihan, dan debugging lintas domain. Untuk satu orang yang
mengurus sendiri, ini menambah kerja tanpa menambah nilai.

**Pilihan Operator:** A, dengan masuk lewat Google sebagai opsi.

---

## 8. Peran

Tiga peran, satu kolom `role` di tabel `users`. Bukan tabel izin terpisah —
skala situs ini tidak menuntutnya, dan izin halus ditangani Policy per model.

| Kemampuan | User umum | Admin | Super admin |
|---|---|---|---|
| Cari & lihat layanan, portofolio, rekam jejak | ✓ | ✓ | ✓ |
| Mulai percakapan & menerima penawaran | ✓ | ✓ | ✓ |
| Buka layanan & portofolio (sebagai pembuat jasa) | ✓ setelah verifikasi | ✓ | ✓ |
| Chat dalam percakapan | ✓ | ✓ | ✓ |
| Lapor sengketa | ✓ | ✓ | ✓ |
| Verifikasi pembuat jasa | — | ✓ | ✓ |
| Menengahi sengketa, menangguhkan akun | — | ✓ | ✓ |
| Kelola kategori | — | ✓ | ✓ |
| Kelola admin | — | — | ✓ |
| Pengaturan situs, log audit global | — | baca | ✓ |

**Satu akun bisa menjadi customer dan pembuat jasa sekaligus.** Tidak ada dua
tabel pengguna. Yang membedakan hanya keberadaan `provider_profile` dan
statusnya. Ini keputusan saya: memisahkan akun membuat orang yang ingin membeli
dan menjual harus punya dua login, dan membuat order tidak bisa dirujuk ke satu
identitas.

---

## 9. Alur

### 9.1 Masuk

Email dan kata sandi, atau **Masuk dengan Google**. Keduanya menghasilkan sesi
cookie yang sama. Akun Google yang emailnya sudah terdaftar otomatis terhubung
ke akun itu — tidak ada akun kedua, tidak ada data terpisah. Akun Google baru
langsung menjadi user umum berstatus aktif.

Verifikasi email dikirim saat daftar manual. Akun Google dianggap terverifikasi
karena Google sudah memeriksanya. Verifikasi email tidak menggantikan verifikasi
pembuat jasa.

### 9.2 Pembuat jasa masuk ke pasar

1. Daftar, lalu lengkapi profil: nama tampilan, keahlian, kota, deskripsi, avatar.
2. Pasang portofolio — tautan video, sampul, kategori, satu kalimat penjelasan.
3. Ajukan verifikasi: unggah KTP dan selfie, atau tunjukkan portofolio publik
   yang bisa diperiksa admin.
4. Admin memutuskan: setujui, atau tolak dengan alasan yang terbaca penyedia.
5. Setelah disetujui, buat layanan: judul, kategori, deskripsi, **harga acuan**,
   estimasi hari, jumlah revisi, apa saja yang didapat.
6. Layanan berstatus `draft` sampai diterbitkan sendiri. Admin bisa
   menyembunyikan layanan yang melanggar.

Harga acuan bukan harga mati. Ia jangkar — angka yang membuat customer tahu
apakah ini kelas yang terjangkau atau tidak, sebelum membuang waktu bertanya.
Angka final lahir dari penawaran.

### 9.3 Customer menemukan apa yang dicari

Beranda menampilkan kategori, layanan unggulan, dan cara kerja dalam tiga
langkah. Dropdown kategori dua tingkat: induk dulu (Iklan & Promosi, Animasi,
Konten Sosial, Editing, Undangan), anak muncul setelah induk dipilih.

Halaman layanan memuat: sampul, harga acuan, estimasi hari, jumlah revisi, apa
yang didapat, portofolio pembuat jasa, rating, jumlah order selesai, dan riwayat
sengketa yang pernah kalah. Yang terakhir ini tidak disembunyikan. Kalau sebuah
platform menjanjikan keterlacakan, ia harus berani menampilkan hal yang tidak
enak dilihat.

### 9.4 Percakapan dan penawaran — inti situs ini

Ini bagian yang menentukan apakah orang memakai situs ini atau kabur ke
WhatsApp. Bentuknya harus lebih enak daripada WhatsApp, bukan lebih aman tapi
lebih repot.

**Percakapan.** Satu thread per pasangan customer dan pembuat jasa, bukan per
layanan. Orang tidak mau punya lima thread untuk lima layanan dari orang yang
sama. Layanan yang sedang dibahas dicatat di penawaran, bukan di percakapan.

```
Percakapan · Budi Edit · [order #A7K2 aktif]
──────────────────────────────────────────────
  Budi    Sampul portofolio "Klip Podcast" itu
          potongannya rapi. Bisa gaya serupa
          untuk 5 klip dari satu sesi 40 menit?
  Anda    Bisa. Kirim tautan Drive-nya ya.
  Budi    [brief terlampir] · durasi 30–45 dtk
  Anda    ┌─ Penawaran ──────────────┐
          │ 5 klip · 30–45 detik     │
          │ Rp 850.000 · 4 hari      │
          │ 2× revisi · berkas akhir │
          │ [ Terima ]  [ Tanya dulu ]│
          └──────────────────────────┘
──────────────────────────────────────────────
 [ Tulis pesan… ]                          [↑]
```

**Brief.** Customer mengisi brief di dalam percakapan: platform tujuan (TikTok,
Reels, Shorts), durasi target, gaya atau referensi, tenggat yang diinginkan,
catatan, dan lampiran referensi bila ada. Brief adalah pesan biasa yang
terstruktur — bukan formulir terpisah yang memutus percakapan.

**Penawaran.** Pembuat jasa membalas dengan penawaran: harga, hari kerja, jumlah
revisi, cakupan pekerjaan, dan catatan. Penawaran tampil sebagai kartu di dalam
percakapan, bukan sebagai pesan teks biasa, supaya tidak ada salah baca.

**Keputusan customer.** Tiga tombol: **Terima**, **Tanya dulu** (kembali ke
chat), atau diamkan sampai kedaluwarsa. Menerima penawaran langsung membentuk
order.

**Aturan yang membuat bagian ini bekerja:**

- Satu percakapan boleh memuat banyak penawaran — harga turun, cakupan berubah,
  revisi ditambah. Semua tersimpan. Yang diterima hanya satu; menerima satu
  menutup penawaran lain di percakapan yang sama.
- Penawaran kedaluwarsa 7 hari. Setelah itu berstatus `kedaluwarsa` dan tidak
  bisa diterima, tapi tetap terbaca sebagai riwayat.
- Customer tidak bisa menerima penawaran milik percakapan orang lain — dicek di
  Policy, bukan di frontend.
- Pembuat jasa tidak bisa mengirim penawaran sebelum akunnya terverifikasi.
  Percakapan tetap boleh berjalan; hanya penawaran yang terkunci. Ini yang
  membuat verifikasi terasa perlu tanpa mematikan percakapan.
- Isi penawaran yang diterima disalin ke order sebagai `snapshot`. Kalau layanan
  atau harga diubah belakangan, order lama tidak ikut berubah.

**Cara chat bekerja secara teknis.** Tanpa WebSocket di versi pertama. Pesan
baru diambil dengan polling 5 detik selama tab aktif, dan pesan yang dikirim
langsung tampil (optimistic update) sebelum server menjawab. Untuk skala ini,
itu cukup, dan jauh lebih sederhana daripada memasang server realtime. Kalau
nanti jumlah percakapan bersamaan menuntut, Laravel Reverb ditambahkan tanpa
mengubah bentuk data.

**Batas dan penjagaan.** Pesan maksimal 2.000 karakter, satu lampiran per pesan
(gambar, PDF, atau zip, maksimal 25 MB — video tidak lewat chat, video lewat
penyerahan hasil). Rate limit 30 pesan per menit dan 200 per jam per akun. Tanda
dibaca per pesan. Lampiran disimpan privat dan diakses lewat rute ber-otorisasi,
bukan URL publik.

**Tentang orang yang pindah ke luar.** Platform tidak memblokir nomor telepon
atau tautan luar di dalam pesan. Memblokir hanya membuat orang pindah lebih
cepat dan lebih diam-diam. Yang dilakukan: satu baris pengingat di atas thread —
*"Percakapan di sini tersimpan dan bisa dipakai sebagai bukti bila terjadi
sengketa."* Itu jujur, tidak mengganggu, dan memberi alasan untuk tetap di dalam.

### 9.5 Order dan pembayaran

Order lahir dari penawaran yang diterima. Isinya: salinan penawaran, harga,
tenggat, jumlah revisi, dan tautan ke percakapan asalnya.

```
penawaran diterima
      │
      ▼
 [menunggu_pembayaran] ──(customer unggah bukti transfer)──► [menunggu_konfirmasi]
      │                                                            │
      │                                          (pembuat jasa konfirmasi
      │                                           setelah dana masuk)
      │                                                            ▼
      │                                                      [dikerjakan]
      │                                                            │
      │                                        (kirim hasil + catatan)
      │                                                            ▼
      │                                                    [menunggu_tinjauan]
      │                                                       │        │
      │                                          (minta revisi)│        │(setuju)
      │                                                       ▼        ▼
      │                                                   [revisi]  [selesai]
      │                                                       │
      │                                    (kirim hasil revisi)
      │                                                       └──► [menunggu_tinjauan]
      │
      └──(batal sebelum pembayaran dikonfirmasi)──► [dibatalkan]
```

`revisi` bukan jalan buntu. Ia menunggu pekerjaan ulang, lalu kembali ke
`menunggu_tinjauan` lewat pengiriman hasil berikutnya. Selama di `revisi`,
customer tidak bisa menekan apa pun — hanya pembuat jasa yang bisa
memindahkannya.

Yang menegakkan kepercayaan di sini:

- Setiap perpindahan status menulis baris di `order_events` — dari, ke, oleh
  siapa, kapan, catatan. Tidak ada perubahan status langsung ke kolom tanpa
  event. Ini bukan kerapian, ini yang membuat sengketa bisa diperiksa.
- Customer hanya bisa menekan "selesai" setelah pembuat jasa mengirim hasil.
- Revisi dibatasi sesuai penawaran. Lewat dari itu, pembuat jasa boleh menolak
  dan mengajukan penawaran tambahan lewat chat yang sama.
- Setelah `selesai`, customer menilai: bintang dan ulasan. Ulasan tidak bisa
  diubah setelah 7 hari. Pembuat jasa boleh membalas sekali.
- Sengketa bisa dibuka dari status mana pun setelah pembayaran dikonfirmasi, dan
  membekukan order sepenuhnya.

### 9.6 Pembayaran di luar platform

Customer mentransfer langsung ke rekening pembuat jasa, lalu mengunggah bukti:
gambar, nominal, nama pengirim, bank pengirim. Pembuat jasa memeriksa mutasinya
dan menekan konfirmasi.

Order hanya masuk `dikerjakan` kalau total pembayaran terkonfirmasi menutup
harga. Kalau kurang, order tetap di `menunggu_konfirmasi` dan sisa tagihan
tertampil. Satu order boleh punya beberapa baris pembayaran — transfer terpecah,
atau transfer pertama salah nominal.

Rekening tujuan ditampilkan di halaman order, diambil dari profil pembuat jasa
dan hanya bisa diubah saat tidak ada order aktif. Ini menutup celah paling
umum: rekening diganti tepat sebelum customer membayar.

### 9.7 Sengketa

Customer atau pembuat jasa membuka laporan dengan kategori yang sesuai dengan
status order (daftar lengkapnya di 10.2 butir o), uraian, dan lampiran. Order
membeku: tidak bisa maju status, tidak bisa dibatalkan, tidak bisa menerima
penawaran baru. **Percakapan tetap terbuka** — di sanalah damai dinegosiasikan,
dan di sanalah buktinya tinggal.

Admin membuka satu layar berisi seluruh riwayat status, seluruh percakapan,
semua berkas, dan rekam jejak kedua pihak. Keputusan yang tersedia:

| Keputusan | Akibat pada order | Akibat pada akun |
|---|---|---|
| `dimenangkan_customer` | order dibatalkan | pembuat jasa dicatat gagal |
| `dimenangkan_penyedia` | order diselesaikan | customer dicatat gagal |
| `damai` | order ditutup dengan catatan | tidak ada catatan gagal |
| `ditangguhkan` | order tetap beku | salah satu akun dibekukan sementara |

Setiap keputusan wajib beralasan dan tersimpan permanen sebagai riwayat, bukan
sebagai satu kolom yang ditimpa. Dua sengketa yang kalah dalam 90 hari membuat
akun muncul di antrean peninjauan admin.

---

## 10. Aturan yang mengikat seluruh sistem

Bagian ini ditulis setelah dokumen ini diperiksa seorang pembangun independen.
Sepuluh lubang ditemukan di alur order; sembilan ditutup di sini, satu dijawab
Operator di bagian 9.4 (penawaran dulu).

**a. Pembatalan — siapa, kapan.**

| Status order | Customer | Pembuat jasa |
|---|---|---|
| menunggu_pembayaran | boleh batal | boleh tolak, alasan wajib |
| menunggu_konfirmasi | boleh batal | boleh tolak |
| dikerjakan | hanya lewat sengketa | hanya lewat sengketa |
| menunggu_tinjauan | hanya lewat sengketa | hanya lewat sengketa |
| revisi | hanya lewat sengketa | hanya lewat sengketa |

Sebelum uang dikonfirmasi, belum ada yang dirugikan, jadi mundur itu wajar.
Setelah dikonfirmasi, ada uang di meja — dan tidak boleh ada tombol yang
menghapus jejaknya.

**b. Kelunasan.** `orders.amount_paid` disimpan sebagai kolom turunan, di-update
saat konfirmasi, supaya daftar order tidak perlu agregat per baris. Aturan
masuknya tetap: `SUM(payments.amount) >= orders.price` pada baris yang
terkonfirmasi.

**c. Tenggat.** `deadline_at` dihitung dari **konfirmasi pembayaran**, bukan dari
pembuatan order — hitungan hari baru masuk akal setelah pembuat jasa mulai
bekerja. Kedaluwarsa 3×24 jam dihitung dari `created_at` pada status
`menunggu_pembayaran`.

Lewat tenggat saat `dikerjakan` **tidak** membatalkan apa pun otomatis. Order
ditandai terlambat, customer mendapat tombol membuka sengketa, pembuat jasa
melihat penanda merah. Pembatalan otomatis hanya untuk order yang tidak pernah
dibayar. Tindakan sistem menulis `order_events` dengan `actor_id = null` dan
catatan `sistem`.

**d. Notifikasi.** Email saja. Tanpa tabel notifikasi, tanpa lonceng di aplikasi.
Daftar event tertutup: order masuk, bukti bayar diunggah, pembayaran
dikonfirmasi, hasil dikirim, pesan baru (digabung per 15 menit, bukan per
pesan), sengketa dibuka, keputusan sengketa, verifikasi diputus. Notifikasi
dalam aplikasi ditunda ke tahap lanjutan.

**e. Damai.** Admin menandai `damai` dan wajib menulis catatan kesepakatan.
Tidak ada tombol persetujuan dua sisi di versi pertama — kesepakatan terjadi di
percakapan, dan percakapan itu buktinya. Kalau nanti perlu persetujuan formal,
itu menambah tabel `dispute_agreements`, bukan mengubah yang sudah ada.

**f. Keputusan sengketa punya riwayat.** `dispute_decisions` menyimpan setiap
keputusan: jenis, oleh siapa, kapan, catatan, dan apakah final. `ditangguhkan`
bersifat sementara — sengketa tetap terbuka, order tetap beku, admin memutuskan
ulang setelah pemeriksaan selesai. Tiga keputusan lain menutup sengketa.

**g. Ambang dua sengketa.** Dihitung sebagai query agregat saat admin membuka
antrean. Tidak ada kolom penghitung, tidak ada job terjadwal. Efeknya hanya
kemunculan di antrean peninjauan; layanan **tidak** disembunyikan otomatis.
Penyembunyian adalah tindakan admin, bukan efek samping angka.

**h. Penangguhan akun.** Dijalankan sebagai satu Action transaksional yang:
menyetel `users.status = ditangguhkan`, menyembunyikan semua layanan aktifnya,
membekukan order aktif, menghentikan pengiriman pesan baru, dan menulis
`audit_logs`. Membuka penangguhan **tidak** memulihkan layanan otomatis —
pembuat jasa harus menerbitkan ulang. Ini keputusan sadar: pemulihan otomatis
membuat akun yang pernah ditangguhkan bisa kembali berjualan tanpa seorang pun
melihat.

**i. Angka pendapatan di dasbor.** Dihitung dari pembayaran terkonfirmasi pada
order yang tidak dibatalkan dan tidak dimenangkan customer. Bukan dari order
selesai — uang yang sudah diterima tetap diterima walau ordernya berakhir
sengketa, dan angka yang salah di sini akan dipakai sebagai senjata dalam
sengketa berikutnya.

### 10.2 Aturan percakapan, penawaran, dan order (hasil pemeriksaan kedua)

Pemeriksaan kedua menemukan dua belas lubang, sebagian besar di sambungan
percakapan–penawaran–order. Semuanya ditutup di sini.

**j. Revisi punya jalan keluar.** Transisi yang sah dari `revisi` hanya satu:
pembuat jasa mengirim hasil berikutnya → `menunggu_tinjauan`. Customer tidak
punya tombol apa pun saat status `revisi`; ia hanya menunggu atau membuka
sengketa.

`revision_used` naik **saat customer menekan minta revisi**, bukan saat hasil
baru dikirim. Alasannya: yang dibatasi penawaran adalah berapa kali customer
boleh meminta, bukan berapa kali penyedia mengirim.

`deadline_at` **digeser** setiap kali revisi diminta: ditambah `revision_days`
(default 1 hari, bisa ditentukan di penawaran). Tanpa ini, order akan tampil
terlambat karena prosedur yang sah, dan penanda terlambat kehilangan arti.

**k. Penawaran tambahan membentuk order baru, bukan mengubah order lama.**
Kalau revisi habis dan pekerjaan perlu ditambah, pembuat jasa mengirim
penawaran baru di percakapan yang sama. Menerimanya membuat order **baru**
dengan `parent_order_id` menunjuk order sebelumnya. Order lama harus sudah
`selesai` atau `dibatalkan` sebelum penawaran tambahan bisa diterima.

Ini menjaga janji yang paling penting: `snapshot` dan `price` pada sebuah order
tidak pernah berubah setelah order itu terbentuk. Kalau order lama diubah,
seluruh gagasan "kesepakatan yang bisa diperiksa" runtuh.

**l. Siklus penawaran ditutup rapi.**

| Kejadian | Akibat |
|---|---|
| Penawaran baru dikirim di percakapan yang sama | penawaran lama berstatus `digantikan` |
| Customer menekan Tolak | `ditolak` |
| Customer menekan Terima | `diterima`; semua penawaran lain di percakapan itu → `ditutup` |
| 7 hari tanpa jawaban | `kedaluwarsa` |
| Percakapan ditutup / akun ditangguhkan | `ditutup` |

Enum `offers.status`: `terkirim`, `digantikan`, `diterima`, `ditolak`,
`ditutup`, `kedaluwarsa`. `digantikan` dan `ditutup` dipisahkan dari `ditolak`
supaya rekam jejak pembuat jasa tidak mencampur "customer menolak harga saya"
dengan "customer memilih versi lain dari saya sendiri".

Tombol **Tolak** ada, eksplisit, dengan alasan opsional.

Hanya pembuat jasa yang boleh membuat penawaran. `created_by` tetap ada di
skema untuk kejelasan jejak, tapi Policy menolak customer. Customer yang ingin
menawar harga melakukannya lewat pesan biasa, dan pembuat jasa menjawab dengan
penawaran resmi. Keputusan saya: penawaran adalah komitmen harga satu pihak,
bukan negosiasi dua arah — kalau dua arah, angka final tidak punya pemilik.

**m. Brief punya tempat di skema.** `messages` mendapat dua kolom: `type`
(`teks` / `brief` / `sistem`) dan `payload` (JSON, kosong untuk teks). Brief
dikirim customer kapan pun, tidak perlu menunggu balasan, dan tampil sebagai
kartu di dalam thread. `offers.brief` tetap ada sebagai salinan isi brief yang
dirujuk penawaran, supaya penawaran bisa dibaca berdiri sendiri.

`offers` mendapat `created_at` dan `updated_at`. Linimasa thread menggabungkan
`messages` dan `offers` berdasarkan `created_at`, diurutkan naik, dengan `id`
sebagai pemutus seri. Tanpa kolom itu urutan thread tidak deterministik.

**n. Chat tetap terbuka saat sengketa; yang beku adalah order.** Ini
memperbaiki kontradiksi di dokumen sebelumnya. Sengketa membekukan kemajuan
order — tidak bisa selesai, tidak bisa batal, tidak bisa kirim hasil — tapi
**percakapan tetap bisa dipakai**. Justru di sanalah damai dinegosiasikan, dan
justru itu yang membuat catatan damai punya bukti.

Yang dibekukan saat sengketa: transisi status order, penawaran baru, dan
penerimaan penawaran. Yang tetap jalan: mengirim pesan dan lampiran.

**o. Sengketa bisa dibuka di mana saja, dengan kategori yang menyesuaikan.**

| Status order | Kategori sengketa yang tersedia |
|---|---|
| menunggu_pembayaran | customer: pembuat jasa hilang / menolak tanpa alasan |
| menunggu_konfirmasi | customer: bukti sudah diunggah, tidak dikonfirmasi |
| dikerjakan | kedua pihak: hasil tidak sesuai, pekerjaan berhenti, hilang |
| revisi | kedua pihak: sama seperti dikerjakan |
| menunggu_tinjauan | kedua pihak: hasil tidak sesuai |
| selesai | customer: hasil tidak sesuai / tidak pernah diterima — **jendela 7 hari** |
| dibatalkan | tidak bisa |

Sengketa yang dibuka atas order `selesai` **mengembalikan** order ke
`menunggu_tinjauan` dan membekukannya. Setelah 7 hari, `selesai` benar-benar
terminal. Tanpa batas ini, order bisa dibuka ulang setahun kemudian dan seluruh
angka kepercayaan kehilangan arti.

**p. Bukti bayar yang tidak pernah dikonfirmasi.** Kasus paling umum di pasar
tanpa escrow, dan sebelumnya tidak punya jalan keluar. Aturannya:

- Bukti diunggah → order `menunggu_konfirmasi`, dan customer **kehilangan
  tombol batal**. Sebelum bukti diunggah, batal itu wajar; sesudahnya, batal
  berarti menyembunyikan uang yang sudah keluar.
- Pembuat jasa punya **3×24 jam** untuk mengonfirmasi atau menolak dengan
  alasan.
- Lewat 3×24 jam tanpa tindakan, order otomatis masuk status
  `menunggu_konfirmasi` **bertanda terlambat**, dan customer mendapat tombol
  **Eskalasi ke admin** — bukan sengketa penuh, tapi laporan ringan yang
  membuka antrean admin.
- Admin bisa: mengonfirmasi pembayaran atas nama pembuat jasa (kalau bukti
  meyakinkan), menolak, atau menangguhkan akun.
- Pembuat jasa yang mengumpulkan 3 eskalasi dalam 90 hari masuk antrean
  peninjauan, sama seperti ambang sengketa.

**q. Verifikasi dicek ulang saat penawaran diterima.** Bukan hanya saat
mengirim. Kalau status verifikasi bukan `disetujui` atau akun ditangguhkan pada
detik penerimaan, penerimaan ditolak dengan pesan yang jelas dan penawaran tetap
`terkirim`.

Penangguhan akun (10h) menutup semua penawaran terbuka milik akun itu
(`ditutup`) dalam transaksi yang sama. Tanpa ini, jaminan pengganti escrow bocor
lewat celah waktu antara penawaran dan penerimaan.

**r. "Mulai percakapan" membawa konteks layanan.** Endpoint menerima
`service_id`. Kalau percakapan untuk pasangan itu belum ada, dibuatkan, dan
sistem menyisipkan satu pesan berjenis `sistem`:

> *Budi membuka percakapan dari layanan "Edit TikTok 30 detik — Rp150.000".*

Kalau percakapan sudah ada, layanan yang barusan diklik **tidak** ditambahkan
sebagai pesan sistem — ia hanya mengisi draft pesan pertama customer
(`"Halo, saya tertarik dengan [judul layanan]"`), supaya thread lama tidak
dipenuhi penanda konteks yang membingungkan.

Unique index pada `(customer_id, provider_id)` menahan klik ganda dan percakapan
kembar.

**s. Status percakapan adalah turunan, bukan sumber kebenaran.**
`conversations.status` hanya bernilai `aktif` atau `ditutup` (arsip). Pembekuan
karena sengketa atau penangguhan **tidak** ditulis ke kolom ini; ia dihitung
saat Policy dievaluasi dari: ada sengketa terbuka pada order terkait, atau akun
salah satu pihak ditangguhkan. Satu sumber kebenaran, dan tidak ada thread yang
beku permanen karena sengketa lama sudah ditutup tapi kolomnya lupa dikembalikan.

**t. Order yang ditinggalkan customer di `menunggu_tinjauan` selesai otomatis
setelah 14 hari.** Job terjadwal harian memindahkannya ke `selesai` dengan
`order_events` bertanda sistem dan catatan `selesai otomatis`. Ulasan tetap bisa
diberikan sampai 30 hari setelahnya; tanpa ulasan, order dihitung selesai tanpa
nilai dan **tidak** mempengaruhi `rating_avg`.

Tanpa aturan ini, setiap customer yang malas menekan tombol membekukan angka
kepercayaan pembuat jasa — dan angka itu inti produk.

**u. Percakapan tanpa pesan 60 hari diarsipkan.** Command harian menyetel
`conversations.status = ditutup` untuk percakapan tanpa pesan 60 hari **dan**
tanpa order aktif. Percakapan yang punya order berjalan tidak pernah diarsipkan.

`ditutup` adalah penanda arsip, bukan kunci: pesan baru dari salah satu pihak
mengembalikannya ke `aktif` otomatis. Kedua pihak boleh mengirim pesan pertama.


---

## 11. Bentuk data

```
users                id, name, email, password?, role, google_id?, avatar,
                     email_verified_at, status(aktif/tertunda/ditangguhkan),
                     created_at

provider_profiles    user_id, display_name, bio, skills(json), city,
                     bank_name, bank_account, bank_holder,
                     verification_status, verification_note,
                     verified_at, verified_by, rating_avg, orders_done
provider_documents   user_id, type(ktp/selfie/tautan), file_path/url, reviewed_by

categories           id, parent_id?, name, slug, icon, sort, is_active
services             id, provider_id, category_id, title, slug, description,
                     price_from, currency, delivery_days, revisions,
                     includes(json), status(draft/aktif/disembunyikan), views
portfolio_items      id, provider_id, title, video_url, cover_path,
                     category_id, description, sort

conversations        id, code, customer_id, provider_id, status(aktif/ditutup),
                     last_message_at, created_at
                     UNIQUE(customer_id, provider_id)
messages             id, conversation_id, sender_id, type(teks/brief/sistem),
                     body, payload(json)?, attachment_path, attachment_name,
                     read_at, created_at
offers               id, code, conversation_id, service_id?, created_by,
                     brief(json), price, delivery_days, revisions,
                     revision_days, includes(json), note,
                     status(terkirim/digantikan/diterima/ditolak/ditutup/
                     kedaluwarsa), expires_at, accepted_at, order_id?,
                     created_at, updated_at

orders               id, code, customer_id, provider_id, service_id?, offer_id,
                     conversation_id, parent_order_id?, snapshot(json), price,
                     amount_paid, status, deadline_at, revision_used,
                     created_at, completed_at
order_events         id, order_id, from_status, to_status, actor_id?, note, created_at
payments             id, order_id, method, amount, proof_path, sender_name,
                     sender_bank, confirmed_at, confirmed_by
deliveries           id, order_id, file_path, note, version, created_at
escalations          id, order_id, raised_by, reason, status(terbuka/
                     ditangani), handled_by, handled_at, created_at

reviews              id, order_id, customer_id, provider_id, rating, body,
                     provider_reply, created_at
disputes             id, code, order_id, opened_by, category, body,
                     status(terbuka/diperiksa/ditutup), opened_at, closed_at
dispute_decisions    id, dispute_id, decision, decided_by, note, is_final,
                     created_at
dispute_attachments  id, dispute_id, file_path, uploaded_by

audit_logs           id, actor_id, action, target_type, target_id, meta(json),
                     ip, created_at
settings             key, value, type
```

Catatan yang menjelaskan pilihan:

- **`snapshot` di order** menyimpan salinan isi penawaran saat diterima. Kalau
  layanan atau harga diubah belakangan, order lama tidak ikut berubah. Inilah
  yang membuat order bisa diperiksa bertahun-tahun kemudian dan tetap masuk akal.
- **Percakapan per pasangan, bukan per order.** Satu percakapan bisa melahirkan
  beberapa order (customer memesan 5 klip, lalu 5 klip lagi bulan depan), dan
  semuanya bisa dibaca sebagai satu riwayat.
- **`offers` terpisah dari `messages`.** Penawaran punya status, kedaluwarsa, dan
  akibat hukum; pesan tidak. Menyatukannya membuat penerimaan penawaran harus
  ditafsirkan dari teks.
- **`payments` terpisah dari `orders`** supaya satu order bisa punya beberapa
  pembayaran.
- **Tidak ada kolom status sengketa di `orders`.** Keberadaan baris di `disputes`
  yang membekukan order. Satu sumber kebenaran.
- **Ulasan menempel ke order, bukan ke layanan.** Satu order, satu ulasan. Rating
  adalah rata-rata yang dihitung ulang saat ulasan masuk.
- **`provider_profiles.bank_*`** ada di sini, bukan di settings, karena rekening
  milik orang, bukan milik situs.

---

## 12. Teknis

### 12.1 Struktur repo

```
marketplace-short-video/
├─ app/
│  ├─ Http/Controllers/Api/V1/     controller tipis, tanpa logika bisnis
│  ├─ Http/Requests/               validasi
│  ├─ Http/Resources/              bentuk JSON keluar
│  ├─ Actions/                     satu kelas, satu tindakan bisnis
│  ├─ Models/ Policies/ Enums/
│  └─ Services/                    OAuth, berkas, notifikasi
├─ routes/api.php                  semua rute di bawah /api/v1
├─ database/migrations, seeders, factories
├─ tests/Feature, tests/Unit
├─ frontend/                       React + Vite + TypeScript
│  └─ src/pages, components, features, lib/api
└─ docs/superpowers/specs/         dokumen ini
```

React dibangun ke `public/app`, disajikan nginx sebagai SPA dengan fallback ke
`index.html`. `/api/*` diteruskan ke PHP-FPM.

### 12.2 Frontend

React 19 + TypeScript + Vite · React Router · TanStack Query (data server dan
cache, termasuk polling chat) · Tailwind CSS + shadcn/ui · React Hook Form +
Zod · Zustand hanya untuk state sesi, bukan untuk data server.

### 12.3 Backend

Laravel 12, PHP 8.3+ · Sanctum cookie stateful · Socialite untuk Google · MySQL 8
di lokal dan produksi (bukan SQLite — supaya tidak ada kejutan tipe data dan
perilaku query saat pindah) · antrean `database` dulu, siap pindah ke Redis ·
tanpa Spatie permission, tiga peran cukup satu kolom dan Policy.

### 12.4 Autentikasi Google

Alur server-side. React mengarahkan ke `/api/v1/auth/google/redirect`, Laravel
menangani callback, membuat atau menemukan pengguna, lalu mengembalikan ke React
dengan sesi cookie aktif. `google_id` disimpan di `users`.

Kalau email sudah ada tapi `google_id` kosong, akun ditautkan langsung — Google
menjamin kepemilikan email. Rahasia OAuth hanya di `.env`. Kalau
`GOOGLE_CLIENT_ID` kosong, tombol Google disembunyikan otomatis.

### 12.5 Berkas dan media

Semua unggahan lewat satu disk dengan nama acak. Berkas privat — bukti transfer,
hasil kerja, lampiran sengketa, lampiran chat — hanya bisa diakses lewat rute
ber-otorisasi yang mengembalikan stream, bukan URL publik. Sampul dan avatar
bersifat publik. Batas: gambar 5 MB, lampiran chat 25 MB, berkas hasil kerja
500 MB, dengan validasi MIME di server, bukan hanya ekstensi.

### 12.6 Keamanan

Rate limit per rute: masuk 5/menit, daftar 3/jam, kirim pesan 30/menit, kirim
penawaran 20/jam. CSRF aktif untuk semua rute non-GET. Policy per model — tidak
ada pengecekan peran yang ditulis di controller. `audit_logs` mencatat tindakan
admin: verifikasi, penyembunyian, keputusan sengketa, perubahan peran,
penangguhan.

### 12.8 Sistem visual — TrustLine

Bahasa visual diambil dari `docs/superpowers/specs/trustline_design.md`. Yang
diadopsi adalah **rupa**, bukan isinya: TrustLine adalah sistem desain untuk
platform mediasi langganan, dan salinan pemasarannya tidak dipakai. Yang dipakai
adalah token warna, tipografi, resep kaca, dan pola komponennya.

**Kenapa bahasa ini cocok.** Situs ini menjual kepercayaan, bukan video. Rupa
yang dibutuhkan adalah rupa institusi: permukaan kaca berlapis yang terbaca
seperti bukti yang ditumpuk, garis biru tipis seperti cetak biru, dan angka
monospace seperti hash yang bisa diperiksa. Itu bukan hiasan — itu argumen.

**Arah rupa.** Frosted glassmorphism di mode terang, neon smoked glassmorphism
di mode gelap. Kisi cetak biru halus di latar, cahaya radial samar di belakang
hero. Kedua mode memakai geometri, skala tipografi, dan susunan informasi yang
identik; yang berubah hanya luminansi, opasitas permukaan, dan intensitas aksen.

**Token warna.**

| Peran | Terang | Gelap |
|---|---|---|
| Latar aplikasi | `#F8FAFC` → `#FFFFFF` | `#050B14` → `#0B132B` |
| Permukaan kaca | `rgba(255,255,255,0.72)` | `rgba(13,20,36,0.65)` |
| Garis kaca | `rgba(255,255,255,0.85)` | `rgba(255,255,255,0.08)` |
| Teks utama | `#0F172A` | `#F8FAFC` |
| Teks kedua | `#475569` | `#94A3B8` |
| Teks samar | `#94A3B8` | `#64748B` |
| Kisi cetak biru | `rgba(37,99,235,0.04)` | `rgba(34,211,238,0.05)` |

Aksen: biru utama `#2563EB` (tombol utama, lencana aktif), biru terang `#3B82F6`
(hover, fokus), plus empat aksen neon yang **membawa arti, bukan selera**:

| Aksen | Nilai | Arti di situs ini |
|---|---|---|
| Cyan | `#06B6D4` / `#22D3EE` | terverifikasi, bukti sah, metrik aktif |
| Emerald | `#10B981` / `#34D399` | selesai, lunas, delta positif |
| Amber | `#F59E0B` / `#FBBF24` | terlambat, menunggu tindakan |
| Purple | `#A855F7` / `#C084FC` | penawaran, negosiasi, angka uang |

Aturan: warna status **wajib** lewat peta di `StatusBadge`, tidak pernah dipilih
langsung di komponen. Satu status, satu warna, di seluruh situs.

**Tipografi.** `Inter` untuk semua teks, `JetBrains Mono` untuk angka uang,
kode order, dan panel bukti. Keduanya dipasang lewat `@fontsource` (bukan tautan
Google) supaya situs tidak bergantung jaringan luar dan tidak berkedip saat
memuat.

| Tingkat | Ukuran | Berat | Tinggi | Tracking |
|---|---|---|---|---|
| Display 1 (hero) | 56–64 px | 800 | 1.08 | −0.03em |
| Display 2 (H2) | 36–42 px | 700 | 1.15 | −0.02em |
| H3 | 24–28 px | 700 | 1.25 | −0.01em |
| H4 (kartu) | 18–20 px | 600 | 1.35 | 0 |
| Body besar | 18 px | 400 | 1.55 | 0 |
| Body | 14–15 px | 400 | 1.60 | 0 |
| Lencana | 11–12 px | 600 | 1.40 | +0.05em |
| Mono | 12–13 px | 400–500 | 1.65 | 0 |

**Resep kaca.** Dua rumus, satu untuk tiap mode, ditulis sekali di
`styles/theme.css` sebagai kelas `.kaca` dan `.kaca-gelap`, tidak diulang di
komponen:

```
terang : rgba(255,255,255,0.72) · blur(20px) saturate(180%)
         garis 1px rgba(255,255,255,0.85)
         bayangan 0 4px 6px -1px rgba(0,0,0,.03),
                  0 20px 25px -5px rgba(0,0,0,.05),
                  inset 0 1px 0 rgba(255,255,255,.9)
gelap  : rgba(13,20,36,0.65) · blur(24px) saturate(200%)
         garis 1px rgba(255,255,255,0.08)
         bayangan 0 10px 30px -10px rgba(0,0,0,.5),
                  inset 0 1px 0 rgba(255,255,255,.12),
                  inset 0 0 20px rgba(6,182,212,.03)
```

Gerak: kartu terangkat `translateY(-4px) scale(1.005)` selama 300 ms dengan
`cubic-bezier(0.16, 1, 0.3, 1)`. Tombol utama terangkat `translateY(-2px)`
dengan cahaya biru. Di mode gelap, garis kartu yang disentuh berubah jadi cyan
dengan pendar `0 0 25px rgba(6,182,212,.2)`.

**Pola komponen yang dipakai.**

1. **Bilah navigasi mengambang.** Kapsul pil `fixed top-6 left-1/2
   -translate-x-1/2 z-50`: lambang, tautan jangkar, sakelar tema, "Masuk",
   lalu tombol utama "Mulai".
2. **Hero jaringan.** Judul dan tombol di tengah, dikelilingi empat modul bukti
   yang ditambatkan — perbandingan sebelum/sesudah di kiri atas, lencana
   "penyedia terverifikasi" dengan radar berdenyut di kanan atas, kisi avatar
   customer di kiri bawah, hub pembuat jasa dengan roda gigi berdenyut di kanan
   bawah — dan satu simpul tengah bertuliskan "Penawaran" yang menghubungkan
   garis masuk dan keluar. Di bawah 1280 px, empat modul itu turun jadi grid dua
   kolom di bawah judul.
3. **Strip metrik.** Empat kartu: angka besar, ikon status, judul, dan satu
   baris pembanding ("dari 3 hari jadi 8 jam").
4. **Kartu kapabilitas.** Tiga kartu: lencana ikon persegi semi-transparan,
   judul, paragraf, dan pil metadata di kaki kartu.
5. **Panel bukti.** Panel gelap dengan tiga titik jendela dan indikator
   berdenyut, memuat kartu penawaran sebagai artefak terstruktur dengan angka
   monospace — bukan JSON telemetri, tapi bentuk yang sama: sesuatu yang bisa
   diperiksa baris demi baris.
6. **Matriks pembanding.** Dua kartu bersebelahan: "Cara lama" dengan permukaan
   slate pudar dan tanda silang merah; "Di sini" dengan permukaan kaca disorot,
   tanda centang emerald, dan pil "tercatat".

**Aksesibilitas dan gerak.** Kontras badan teks minimal 4.5:1, judul besar 3:1.
Titik henti: 640, 768, 1024, 1280 px. Semua transformasi dan denyut berhenti
jadi opasitas statis saat `prefers-reduced-motion: reduce`.

**Sakelar tema.** Tema disimpan di `localStorage`, mengikuti
`prefers-color-scheme` saat pertama dibuka, dan dipasang sebagai kelas `dark`
pada `<html>`. Tidak ada kedipan: skrip kecil di `index.html` menetapkan kelas
sebelum React dimuat.

### 12.7 Pengujian

Feature test untuk setiap transisi status order, termasuk jalur yang harus
ditolak. Feature test otorisasi: user A tidak bisa membaca percakapan atau order
user B, admin tidak bisa mengangkat super admin, penawaran tidak bisa diterima
dari percakapan lain. Unit test untuk perhitungan rating, batas revisi, dan
kedaluwarsa penawaran. Tes berjalan di SQLite in-memory untuk kecepatan, dengan
catatan: query yang memakai fitur khusus MySQL wajib punya tes di MySQL juga.

---

## 13. Halaman

**Publik**
```
/                       beranda — kategori, layanan unggulan, cara kerja
/kategori/{slug}        daftar layanan, saringan harga dan waktu
/layanan/{slug}         detail layanan + portofolio + tombol "Mulai percakapan"
/penyedia/{username}    profil publik: portofolio, rating, order selesai, sengketa
/masuk  /daftar         email + kata sandi, tombol Google
```

**Customer**
```
/dashboard              order aktif, penawaran menunggu jawaban, tenggat
/pesan                  daftar percakapan, penanda belum dibaca
/pesan/{code}           thread: chat, brief, kartu penawaran, tombol terima
/order/{code}           linimasa status, unggah bukti, hasil kerja, tombol selesai
/order/{code}/sengketa
```

**Pembuat jasa**
```
/penyedia/dashboard     permintaan masuk, antrean kerja, pendapatan tercatat
/penyedia/layanan       buat dan ubah layanan
/penyedia/portofolio    kelola item portofolio
/penyedia/verifikasi    ajukan dan pantau status
/pesan                  sama seperti customer — satu kotak masuk untuk kedua peran
```

**Admin**
```
/admin                  ringkasan: order hari ini, antrean verifikasi, sengketa terbuka
/admin/verifikasi       antrean pembuat jasa
/admin/sengketa         daftar + ruang pemeriksaan satu layar
/admin/kategori         kelola kategori dua tingkat
/admin/pengguna         cari, tangguhkan, ubah status
```

Super admin menambah `/admin/pengguna-admin`, `/admin/pengaturan`, `/admin/audit`.

---

## 14. Tahapan

**Urutan kerja ditetapkan Operator:** semua layar dibangun lebih dulu di
frontend, baru backend menyusul. Rencana kerja mengikuti urutan itu.

**Gelombang 1 — Kerangka dan layar (frontend, data contoh).**
Repo, Laravel kosong sebagai API, React + Vite + Tailwind, sistem desain,
tata letak, lalu layar demi layar: landing page (hero lebih dulu, section
menyusul), halaman masuk dan daftar, dasbor admin, dasbor customer, dasbor
pembuat jasa. Semuanya memakai data contoh berjenis, bukan API.

**Gelombang 2 — Backend fondasi.** Migrasi, model, autentikasi email dan
Google, peran, Policy, lalu layar gelombang 1 disambungkan ke API sungguhan.

**Gelombang 3 — Katalog.** Kategori, layanan, portofolio, pencarian dan
saringan, profil publik pembuat jasa, panel admin kategori.

**Gelombang 4 — Percakapan dan transaksi.** Chat, brief, penawaran,
penerimaan, order, mesin status dan event, bukti bayar, penyerahan hasil,
ulasan.

**Gelombang 5 — Kepercayaan.** Verifikasi, sengketa, keputusan admin, eskalasi,
audit log, penangguhan, pengaturan situs, pengerasan, deploy akhir.

Gelombang 1 bisa diperlihatkan ke orang lain tanpa satu pun tabel di database.
Gelombang 3 membuat katalog hidup. Gelombang 4 yang membuat situs ini berguna.
Gelombang 5 yang membuat alasannya hidup.

---

## 15. Yang diserahkan ke pembangun

- Nama domain dan merek final. "EVICOMP — Editing Video Composite" adalah nama kerja.
- Isi kategori awal — desain ini mengasumsikan lima induk dua tingkat, isinya
  ditentukan saat seeder dibuat.
- Metode verifikasi yang dipakai lebih dulu: unggah KTP, atau cukup tautan
  portofolio yang bisa diperiksa. Keduanya tersedia; admin yang memilih per
  pengajuan.
- Kebijakan retensi berkas — berapa lama bukti transfer dan hasil kerja disimpan.
  Desain ini mengasumsikan tidak dihapus otomatis; penghapusan manual super admin.
- Apakah chat memakai lampiran sejak awal. Desain ini mengasumsikan ya, satu
  lampiran per pesan.

---

## 16. Keputusan yang saya ambil, bukan Operator

Dicatat supaya bisa dibantah:

1. Satu tabel `users` untuk semua peran, bukan tabel terpisah customer dan
   pembuat jasa.
2. Kategori dua tingkat.
3. Portofolio memakai tautan video, bukan unggahan berkas.
4. Percakapan per pasangan orang, bukan per order atau per layanan.
5. Penawaran disimpan sebagai entitas sendiri, bukan pesan teks.
6. Penawaran kedaluwarsa 7 hari.
7. Chat tanpa WebSocket; polling 5 detik di versi pertama.
8. Nomor telepon dan tautan luar tidak diblokir di chat.
9. Pembatalan hanya mungkin sebelum pembayaran dikonfirmasi; sesudahnya hanya
   lewat sengketa.
10. Tenggat dihitung dari konfirmasi pembayaran; keterlambatan tidak membatalkan
    otomatis.
11. Notifikasi email saja, daftar event tertutup, tanpa lonceng aplikasi.
12. Keputusan sengketa disimpan sebagai riwayat; `ditangguhkan` bersifat sementara.
13. Penangguhan menyembunyikan layanan dan membekukan order dalam satu transaksi;
    pemulihan tidak mengembalikan layanan otomatis.
14. Rekening pembuat jasa tidak bisa diubah saat ada order aktif.
15. Ulasan menempel ke order, bukan ke layanan.
16. MySQL di lokal, bukan SQLite.
17. Tanpa Spatie permission; Policy Laravel cukup.
18. Revisi punya jalan keluar: pembuat jasa kirim hasil → kembali ke
    `menunggu_tinjauan`; tenggat digeser 1 hari per revisi.
19. Penawaran tambahan membentuk order baru (`parent_order_id`), order lama tidak
    pernah diubah.
20. Penawaran lama otomatis `digantikan` saat penawaran baru dikirim; `ditolak`
    dan `ditutup` dipisahkan supaya rekam jejak tidak mencampur sebab.
21. Hanya pembuat jasa yang boleh membuat penawaran; customer menawar lewat
    pesan biasa.
22. Brief disimpan sebagai pesan berjenis (`type` + `payload`), bukan formulir
    terpisah.
23. Chat tetap terbuka saat sengketa; yang beku adalah order.
24. `selesai` bisa disengketakan hanya dalam 7 hari, dan sengketa itu
    mengembalikan order ke `menunggu_tinjauan`.
25. Bukti bayar tanpa konfirmasi 3×24 jam membuka jalur **Eskalasi ke admin**,
    bukan sengketa penuh; 3 eskalasi dalam 90 hari masuk antrean peninjauan.
26. Verifikasi dicek ulang saat penawaran diterima, dan penangguhan menutup semua
    penawaran terbuka dalam transaksi yang sama.
27. `conversations.status` hanya `aktif`/`ditutup`; pembekuan dihitung dari
    sengketa dan penangguhan, bukan disimpan.
28. Order di `menunggu_tinjauan` selesai otomatis setelah 14 hari; ulasan masih
    bisa masuk sampai 30 hari sesudahnya.
29. Percakapan tanpa pesan 60 hari dan tanpa order aktif diarsipkan; pesan baru
    membukanya kembali.

---

## 17. Yang masih terbuka

Dua pemeriksaan independen sudah dijalankan. Pemeriksaan pertama menemukan
sepuluh lubang di alur order; sembilan ditutup di bagian 10.1, satu (harga)
dijawab dengan model penawaran. Pemeriksaan kedua menemukan dua belas lubang di
sambungan percakapan–penawaran–order; semuanya ditutup di bagian 10.2.

Dokumen ini siap dipakai menulis rencana kerja. Yang masih menunggu Operator
hanya persetujuan, bukan jawaban teknis.

Kalau ada yang ingin dibantah dari dua puluh sembilan keputusan di bagian 16,
sekarang waktunya — setelah rencana kerja ditulis, mengubahnya jauh lebih mahal.
