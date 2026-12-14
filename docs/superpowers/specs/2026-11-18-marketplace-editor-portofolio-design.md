# Marketplace Editor — Dokumen Desain

**Nama kerja:** EVICOMP — Editing Video Composite (nama merek final belum ditentukan)
**Tanggal:** 18 November 2026
**Status:** menunggu persetujuan Operator
**Ditulis oleh:** Lian
**Mengamendemen:** `2026-11-13-marketplace-short-video-design.md`

---

## 1. Mengapa dokumen ini ada

Desain 13 November ditulis untuk **short video** dan menempatkan *layanan*
sebagai pusat halaman. Setelah dua gelombang dikerjakan dan web dicoba
langsung, tiga hal ternyata tidak sesuai:

1. Situs ini untuk **editor** — short video *dan* long video. Kata "long"
   tidak pernah muncul sekali pun di 1.024 baris desain lama.
2. **Portofolio adalah jantung situs**, bukan tempelan di halaman layanan.
   Yang membuat customer berani memesan adalah melihat hasil kerja editor,
   bukan membaca daftar harga.
3. Halaman `/kategori` dan seluruh halaman katalog **belum pernah
   direncanakan**. Beranda sudah menautkan ke sepuluh halaman yang tidak ada
   (`/kategori/{slug}`, `/layanan/{slug}`), sehingga pengunjung menekan
   kategori dan mendapat 404.

Dokumen ini menggantikan bagian-bagian desain lama yang bertentangan, dan
menetapkan urutan kerja ulang. Bagian desain lama yang **tidak** disebut di
sini tetap berlaku, terutama §10 (aturan order, pembayaran, sengketa) dan
§12.8 (sistem visual TrustLine).

---

## 2. Apa yang dibangun

Sebuah pasar tempat orang menemukan **editor video** — yang mengerjakan
short video maupun long video — melihat hasil kerja mereka, berbicara
langsung, menyepakati harga, dan mengawal pekerjaan sampai selesai.

Dua pihak bertemu. Di satu sisi **editor**: orang yang memotong, menyunting,
memberi subtitle, membuat animasi. Di sisi lain **customer**: pemilik brand
kecil, admin media sosial, panitia acara — orang yang butuh video dan tidak
tahu harus menghubungi siapa.

Editor memasang **karya** dan **layanan**. Customer melihat karya, menilai
apakah orang ini bisa dipercaya, lalu memulai percakapan.

Platform tidak memegang uang. Platform memegang **bukti**: kesepakatan
tertulis, percakapan tersimpan, status pekerjaan yang tidak bisa diubah
diam-diam, berkas hasil kerja yang tercatat kapan dan oleh siapa dikirim,
rekam jejak kedua pihak yang terbaca sebelum orang memutuskan percaya.

Kalau terjadi penipuan, yang ada bukan cerita dari ingatan. Yang ada jejak.

---

## 3. Sasaran

1. Customer bisa membuka kategori, menyaring sampai ke editor yang tepat,
   dan melihat karya mereka tanpa berpindah situs.
2. Setiap editor punya halaman profil publik yang berfungsi sebagai
   portofolio — dibuka orang untuk menilai, bukan sekadar formulir jasa.
3. Editor baru bisa mendapat order pertama meski belum punya riwayat.
4. Harga disepakati lewat penawaran tertulis di dalam chat, bukan tebakan.
5. Setiap order punya status dan riwayat perubahan yang menyebut siapa,
   kapan, dari status apa ke apa.
6. Tidak ada tautan yang menjanjikan halaman yang belum ada.

---

## 4. Bukan sasaran

- Pembayaran di dalam platform (tidak ada escrow; uang mengalir langsung).
- Unggah berkas video (tahap pertama hanya tautan; lihat §7).
- Aplikasi seluler.
- Notifikasi surel transaksional.
- WebSocket — chat memakai polling saat tab aktif.
- Multi-bahasa. Antarmuka Indonesia saja.

---

## 5. Anti-sasaran — gagal walaupun teknis berjalan

- **Customer tidak bisa melihat karya editor sebelum memesan.** Kalau
  portofolio hanya bisa dilihat setelah masuk, seluruh alasan situs ini ada
  hilang.
- **Editor long video dan short video bercampur tanpa cara memisahkan.**
  Customer yang butuh klip 30 detik akan menyerah menyaring sendiri.
- **Editor baru tidak pernah muncul.** Kalau peringkat hanya mengurutkan
  rating, editor tanpa riwayat tidak akan pernah dapat order pertama, dan
  pasar berhenti tumbuh.
- **Foto tidak ada.** Kartu tanpa gambar membuat situs ini terbaca seperti
  direktori, bukan portofolio.
- **Tautan mati.** Setiap tautan yang terlihat harus menuju halaman yang ada.
- **Percakapan pindah ke WhatsApp sebelum kesepakatan tercatat.**
- **Status order berubah tanpa jejak.**

---

## 6. Batasan yang mengikat

- **Video tetap berupa tautan** (`video_url`), bukan unggahan. Alasan:
  server harus ringan saat rilis publik. Unggahan menyusul; lihat §7.
- **Foto sampul diunggah**, disimpan di disk lokal. Tidak ada cara menautkan
  sampul dari situs luar tanpa bergantung pada pihak ketiga yang bisa mati.
- Batas foto **2 MB**, dipotong ke **16:9**. Batas video kelak **100 MB**.
- Tumpukan teknologi tidak berubah: Laravel 12 + MySQL 8 + React 19 + Vite 8
  + Tailwind 4 + TanStack Query 5.
- Nilai heksadesimal hanya di `src/styles/theme.css`.
- Setiap layar layak di 375 px tanpa gulir horizontal.
- Tidak ada `any` di TypeScript. `strict: true`.
- Tombol yang belum tersambung wajib `disabled` dan menyebut tahapnya.

---

## 7. Jalan menuju unggahan video

Tahap pertama: tautan saja. Tabel harus **siap** menerima unggahan tanpa
dibongkar, jadi sejak awal ada tiga kolom di `portfolio_items`:

| Kolom | Tahap 1 | Tahap 2 (kelak) |
|---|---|---|
| `video_url` | tautan YouTube/Drive/Instagram | `null` |
| `video_path` | `null` | berkas di disk |
| `video_source` | `'tautan'` | `'unggahan'` |

Antarmuka memilih berdasarkan `video_source`. Tidak ada percabangan di
belasan tempat. Batas 100 MB ditegakkan di validasi `video_path` saat tahap 2
dipasang; sekarang kolomnya kosong dan tidak dipakai.

---

## 8. Bentuk katalog — dua sumbu

Kategori induk menyatakan **jenis konten**. Subkategori menyatakan **jenis
pekerjaan**. Format video menjadi **tingkat ketiga** berupa tab, bukan
tingkat pohon.

```
Iklan & Promosi          Animasi               Konten Sosial
├── Iklan TikTok         ├── Animasi Logo      ├── UGC
├── Video Produk         └── Animasi 2D        └── Reels & Shorts
└── Testimoni

Editing                  Undangan
├── Potong Podcast       └── Undangan Pernikahan
└── Subtitle & Caption
```

Lima induk, sepuluh anak — **persis yang sudah ada di database.** Tidak ada
yang dihapus.

Di halaman subkategori, format muncul sebagai tab:

```
/kategori/iklan-promosi/iklan-tiktok

  Iklan & Promosi › Iklan TikTok
  ┌ Semua ┐ ┌ Short Video ┐ ┌ Long Video ┐
```

Tab yang tidak berisi apa pun **disembunyikan**, bukan ditampilkan kosong.
Iklan TikTok kemungkinan hanya punya tab Short.

### Mengapa tab, bukan tingkat pohon

Menaruh format sebagai anak kategori akan memaksa memecah subkategori yang
sebenarnya satu pasar ("Video Produk Short", "Video Produk Long") dan
melipatgandakan pohon tanpa menambah informasi. Tab menyaring tanpa
mengubah struktur.

---

## 9. Siapa yang muncul di kategori

**Editor muncul di sebuah subkategori bila ia punya layanan atau karya di
subkategori itu.** Ini keputusan Operator (opsi "gabungan").

Alasannya: yang menentukan adalah bukti, bukan klaim. Editor yang punya
karya di "Iklan TikTok" berhak muncul meski belum memasang layanan di sana.
Editor yang hanya mencentang kategori di profilnya tanpa karya atau layanan
tidak muncul — itu klaim tanpa bukti.

Konsekuensi teknis: tidak perlu tabel penghubung editor↔kategori. Query
menggabungkan `services` dan `portfolio_items` yang sudah punya
`category_id`.

---

## 10. Kartu editor

Yang paling menentukan, menurut Operator, berurutan: **foto**, rating,
jumlah order selesai, perangkat yang dikuasai, harga mulai.

```
┌────────────────┐
│                │  ← foto sampul 16:9, paling besar
│     [foto]     │
│ ✓ Terverifikasi│
└────────────────┘
Budi Santoso              ★ 4.8 (37)
Surabaya · 24 order selesai
Premiere Pro · After Effects · CapCut
mulai Rp150.000      [ Lihat profil → ]
```

- Foto di atas, selebar kartu — bukan avatar bulat kecil. Yang dijual adalah
  hasil visual; mata harus jatuh ke gambar dulu.
- Rating dan jumlah order sebaris — keduanya menjawab pertanyaan yang sama.
- Perangkat dikuasai jadi baris kecil: penyaring, bukan alasan memilih.
- Harga mulai di kaki kartu sebagai jangkar, bukan janji.

### Editor baru

Editor tanpa riwayat menampilkan **lencana "Baru"** di tempat rating, dan
**angka nol tidak ditampilkan**. Bukan `★ 0.0 (0)` — itu terbaca seperti
penilaian buruk, padahal artinya belum ada penilaian.

**Editor yang belum terverifikasi tetap tampil**, dengan lencana abu-abu
"Belum terverifikasi" di tempat lencana hijau. Menyembunyikan mereka akan
membuat katalog Gelombang 3 kosong, karena verifikasi baru dipasang di
Gelombang 5. Verifikasi tetap penting — tetapi pentingnya terasa saat
**menerima order**, bukan saat dilihat orang.

**Urutan bawaan:** `orders_done` menurun, dengan **satu editor baru
disisipkan setiap 5 kartu**. Tanpa penyisipan, editor baru tidak akan pernah
muncul di halaman pertama dan tidak akan pernah mendapat order pertama.
Nilai `sort=` yang diterima: `terbukti` (bawaan), `rating`, `terbaru`,
`termurah`.

**`mulai Rp…` dihitung dari subkategori yang sedang dibuka** — harga terendah
dari layanan editor itu yang kategorinya cocok. Kalau dihitung dari seluruh
layanan, kartu di kategori murah bisa menampilkan angka dari layanan yang
tidak relevan, dan customer merasa ditipu saat membuka profil.

---

## 11. Halaman profil editor

`/penyedia/{username}` — header dulu, karya menyusul. Keputusan Operator.

```
┌──────────────────────────────────────────────────┐
│  ┌──────────┐                                    │
│  │          │  Budi Santoso     ✓ Terverifikasi  │
│  │  [foto]  │  Editor short & long video         │
│  └──────────┘  Surabaya                            │
│                ★ 4.8 · 37 ulasan · 24 order selesai │
│                ┌─────────────────────┐             │
│                │ Mulai percakapan  → │             │
│                └─────────────────────┘             │
│  ────────────────────────────────────────────────  │
│  Premiere Pro · After Effects · CapCut · Subtitle  │
│  "Saya potong podcast jadi klip vertikal…"         │
└──────────────────────────────────────────────────┘

Karya (12)          [ Semua ] [ Short ] [ Long ]
┌────────┐ ┌────────┐ ┌────────┐
│ video  │ │ video  │ │ video  │
└────────┘ └────────┘ └────────┘

Layanan
· Potong podcast 5 klip    mulai Rp150.000

Ulasan (37)
```

**Tab Semua/Short/Long di dinding karya** — keputusan saya. Customer yang
datang dari tab "Iklan TikTok → Short" tidak mau menggulir dua belas karya
long video untuk menemukan yang relevan.

**Setiap karya punya sampul sendiri** yang diunggah editor (2 MB, 16:9),
disimpan di `portfolio_items.cover_path`. Tanpa sampul, dinding karya hanya
menampilkan kotak abu-abu — dan itu bukan portofolio, itu tabel.

**Riwayat sengketa yang pernah kalah ditampilkan** sebagai baris kecil di
header bila angkanya bukan nol. Ini diwajibkan desain lama §9.3: kalau
platform menjanjikan keterlacakan, ia harus berani menampilkan hal yang
tidak enak dilihat.

Halaman profil **publik** — bisa dibuka tanpa masuk. Tanpa itu, seluruh
alasan portofolio ada hilang.

---

## 12. Perubahan skema

Tujuh perubahan. Semuanya aditif; tidak ada kolom yang dihapus.

| # | Tabel | Perubahan | Alasan |
|---|---|---|---|
| 1 | `provider_profiles` | `+ username varchar(40) unique` | Alamat profil publik `/penyedia/{username}`. Sekarang belum ada. |
| 2 | `provider_profiles` | `+ cover_path varchar(255)` | Foto sampul kartu dan header profil. |
| 3 | `services` | `+ format varchar(10)` — `short`/`long`/`keduanya` | Menentukan tab mana yang memuat layanan ini. |
| 4 | `portfolio_items` | `+ format varchar(10)` — `short`/`long` | Sama, untuk karya. |
| 5 | `portfolio_items` | `+ duration_seconds smallint unsigned null` | Ditampilkan di kartu karya. Boleh kosong. |
| 6 | `portfolio_items` | `+ video_path`, `+ video_source` | Jalur unggahan kelak (§7). |
| 7 | `users` | `+ cover_path` tidak perlu — pakai `avatar` yang sudah ada | Tidak berubah. |

`username` diisi otomatis dari `display_name` saat pertama kali dibuat, dan
harus unik. Kalau bentrok, ditambah akhiran angka.

**`username` tidak pernah berubah** setelah dibuat, meski `display_name`
diubah. Alasannya: alamat profil dibagikan orang di luar situs (bio Instagram,
CV, kartu nama). Kalau berubah, tautan lama mati. Nama tampilan bebas diubah
kapan saja; alamatnya tetap.

**Kata terlarang** saat membuat username, karena bertabrakan dengan rute
statis di bawah `/penyedia`:

```
dashboard · layanan · verifikasi · portofolio · pesan
order · pengaturan · sengketa · admin · api · app
masuk · daftar · kategori · penyedia
```

Router mencocokkan rute statis **lebih dulu**, baru `:username`. Jadi kalau
kata terlarang lolos, halaman dasbor tetap menang — tapi username itu tetap
ditolak agar tidak membingungkan.

**Format default:** `keduanya` untuk layanan, `short` untuk karya — supaya
data lama tidak perlu diisi ulang. Seeder diperbarui agar semua baris punya
format yang masuk akal.

---

## 13. Penyimpanan foto

- Disk: `public` lokal, `php artisan storage:link`.
- Folder: `storage/app/public/sampul/{provider_id}/`.
- Batas 2 MB, tipe `jpg|jpeg|png|webp`, dipotong 16:9 lewat Intervention Image
  atau GD langsung.
- Nama berkas di-hash; nama asli tidak pernah dipakai (menghindari karakter
  aneh dan kebocoran informasi).
- Berkas lama dihapus saat diganti — bukan ditumpuk.

---

## 14. Halaman yang ditambahkan

| Rute | Isi | Akses |
|---|---|---|
| `/kategori` | Lima kategori induk + anaknya, jumlah editor per kategori | publik |
| `/kategori/{induk}` | Subkategori dari induk itu + daftar editor | publik |
| `/kategori/{induk}/{anak}` | Tab Semua/Short/Long + kartu editor | publik |
| `/layanan/{slug}` | Detail layanan + karya editor + tombol mulai percakapan | publik |
| `/penyedia/{username}` | Profil publik: header, karya, layanan, ulasan | publik |
| `/penyedia/portofolio` | Kelola karya (tambah/ubah/urutkan) | editor, perlu masuk |

Enam halaman ini yang membuat beranda tidak lagi berbohong.

---

## 15. Endpoint API yang ditambahkan

```
GET  /api/v1/categories                          (ada, perluas: jumlah editor)
GET  /api/v1/categories/{slug}                   (baru: induk + anak + hitungan)
GET  /api/v1/providers?category=&format=&sort=&q= (baru: daftar editor tersaring)
GET  /api/v1/providers/{username}                (baru: profil publik)
GET  /api/v1/providers/{username}/portfolio      (baru: karya, bisa disaring format)
POST /api/v1/provider/profile                    (baru: buka jasa — buat profil editor)
POST /api/v1/provider/portfolio                  (baru: tambah karya)
PUT  /api/v1/provider/portfolio/{id}             (baru: ubah karya)
DEL  /api/v1/provider/portfolio/{id}             (baru: hapus karya)
POST /api/v1/provider/portfolio/{id}/cover       (baru: unggah sampul karya)
POST /api/v1/provider/cover                      (baru: unggah foto sampul profil)
POST /api/v1/provider/services                   (baru: buat layanan)
PUT  /api/v1/provider/services/{id}              (baru: ubah layanan)
DEL  /api/v1/provider/services/{id}              (baru: nonaktifkan layanan)
```

Semua endpoint `GET` di atas **publik** — tanpa `auth`.

---

## 16. Aturan yang mengikat

1. **Tidak ada tautan ke halaman yang belum ada.** Tombol yang belum
   tersambung `disabled` dan menyebut tahapnya.
2. **Halaman profil publik tanpa masuk.** Kalau harus masuk, portofolio mati.
3. **Tab format yang kosong disembunyikan.**
4. **Angka nol tidak ditampilkan sebagai penilaian.** Editor baru memakai
   lencana "Baru".
5. **Foto wajib ada di kartu.** Editor tanpa foto memakai sampul abu-abu
   bergambar ikon, bukan kartu kosong.
6. **Satu editor bisa muncul di beberapa subkategori** bila ia punya karya
   di masing-masing. Itu benar, bukan bug.
7. **Sengketa yang pernah kalah ditampilkan** di profil publik.
8. **Urutan tidak pernah menebak.** Data kosong tampil `—`, bukan `0`.
9. **Semua gambar punya teks alternatif** yang menyebut judul karya, bukan
   "gambar".
10. **Harga mulai adalah jangkar.** Labelnya "mulai", bukan harga pasti —
    karena harga sebenarnya disepakati lewat penawaran.

---

## 17. Tahapan ulang

Desain lama menaruh katalog di Gelombang 3 dan verifikasi di Gelombang 5.
Urutan itu membuat pintu penerimaan order dibangun **sebelum** penjaganya.
Urutan baru:

**Gelombang 3 — Katalog dan portofolio.** Skema §12, penyimpanan foto §13,
enam halaman §14, empat belas endpoint §15, kartu editor §10, profil publik
§11, CRUD layanan, panel admin kategori (CRUD dua tingkat), **dan alur "buka
jasa"** (§20). **Ini yang paling mendesak** karena beranda sudah menautkan ke
halaman-halaman ini.

**Gelombang 4 — Percakapan dan transaksi.** Chat, brief, penawaran,
penerimaan, order, mesin status, event log, bukti bayar, penyerahan hasil,
ulasan. Event log ditulis **sejak transisi pertama**, bukan dipasang
belakangan.

**Gelombang 5 — Kepercayaan dan rilis.** Verifikasi, sengketa, keputusan
admin, eskalasi, audit log, penangguhan, pengaturan situs, pengerasan,
deploy. Verifikasi harus selesai **sebelum** Gelombang 4 dibuka untuk umum;
kalau tidak, anti-sasaran nomor satu di §5 tercapai.

**Gelombang 6 — Unggahan video.** Batas 100 MB, transcoding kalau perlu,
pemutar di dalam halaman. Hanya setelah Gelombang 3–5 stabil.

---

## 18. Yang diserahkan ke pembangun

- Nama merek dan domain final.
- Isi kategori awal — struktur lima induk sepuluh anak sudah ada; isinya
  boleh disesuaikan admin lewat panel.
- Apakah pemutar video di dalam halaman memakai `<iframe>` penyedia tautan
  atau hanya kartu sampul yang membuka tab baru. **Keputusan pembangun**,
  karena bergantung pada platform tautan yang dipakai editor.
- Berapa banyak karya yang ditampilkan sebelum "lihat semua" (usul: 12).
- Kebijakan retensi berkas.

---

## 19. Keputusan yang saya ambil, bukan Operator

Ditandai agar bisa dibantah:

1. Kolom `format` di `services` dan `portfolio_items` (§12).
2. Foto disimpan lokal, 2 MB, 16:9, nama di-hash (§13).
3. Tab Semua/Short/Long di dinding karya profil (§11).
4. Sengketa yang pernah kalah ditampilkan di header (§11).
5. Editor baru memakai lencana "Baru", bukan angka nol (§10).
6. Tiga kolom jalur unggahan disiapkan sejak sekarang (§7).
7. Enam halaman dan empat belas endpoint di §14–§15.
8. Urutan gelombang baru di §17 — verifikasi naik sebelum transaksi dibuka.
9. `username` diisi otomatis dari nama tampilan, ditambah akhiran angka bila
   bentrok; **tidak pernah berubah**, dan punya daftar kata terlarang (§12).
10. **Editor baru mendaftar sebagai `user` biasa**, lalu menekan "Buka jasa"
    di dasbor. Profil editor tidak dibuat otomatis saat mendaftar (§20).
11. **CRUD layanan masuk Gelombang 3**, bukan ditunda. Tanpa itu editor tidak
    bisa menjual dan tombol "Layanan baru" tetap mati.
12. **Editor belum terverifikasi tetap tampil** di katalog dengan lencana
    "Belum terverifikasi", bukan disembunyikan (§10). Menyembunyikan mereka
    membuat katalog Gelombang 3 kosong.
13. **Setiap karya punya sampul sendiri** yang diunggah editor, bukan kotak
    abu-abu. Tanpa sampul, dinding karya tidak bisa disebut portofolio (§11).
14. **Urutan bawaan katalog**: `orders_done` menurun, dengan satu editor baru
    disisipkan setiap 5 kartu (§10).
15. **`mulai Rp…` dihitung dari subkategori yang sedang dibuka**, bukan dari
    seluruh layanan editor. Kalau tidak, kartu di kategori murah bisa
    menampilkan angka dari layanan yang tidak relevan (§10).
16. **`q=` mencari di** `display_name`, `city`, `skills`, judul layanan, dan
    judul karya. Pencarian lintas relasi, bukan satu kolom (§15).

---

## 20. Alur "buka jasa"

Ini lubang terbesar yang pemeriksa temukan: **tidak ada cara seorang user
menjadi editor.** `AuthController::register` hanya membuat baris `users`.
`provider_profiles` sekarang hanya lahir dari seeder. Tanpa alur ini, katalog
Gelombang 3 hanya berisi enam baris contoh selamanya.

Bentuknya:

```
/daftar  →  user biasa (role = user)
   ↓
/dashboard  →  kartu "Punya keahlian editing? Buka jasa"
   ↓  tekan
/penyedia/buka  →  form: nama tampilan, bio, kota, perangkat, foto sampul
   ↓  simpan
provider_profiles dibuat, username digenerate, status = 'belum_diajukan'
   ↓
/penyedia/dashboard  →  bisa memasang karya dan layanan
   ↓
/penyedia/verifikasi  →  ajukan verifikasi (Gelombang 5)
```

**Keputusan: profil editor tidak dibuat otomatis saat mendaftar.** Alasannya —
sebagian besar pengguna situs ini adalah customer. Membuatkan profil editor
untuk setiap orang yang mendaftar akan mengotori katalog dengan editor kosong
yang tidak pernah memasang apa pun.

**Siapa yang muncul di katalog:** editor yang profilnya sudah punya **minimal
satu karya atau satu layanan**. Profil kosong tidak muncul, meski sudah dibuat.
Ini bukan syarat tambahan yang saya karang — ini turunan langsung dari §9
("editor muncul bila punya layanan atau karya").

Status `verification_status` saat profil dibuat: `belum_diajukan`. Nilai ini
**belum ada** di enum sekarang (`menunggu`, `disetujui`, `ditolak`) — perlu
ditambahkan, karena "belum mengajukan" berbeda dari "sedang menunggu
diperiksa". Selama belum diajukan, editor tetap tampil di katalog dengan
lencana abu-abu.

---

## 21. Yang masih terbuka

Tidak ada yang menunggu jawaban Operator. Dokumen ini siap dipakai menulis
rencana kerja setelah disetujui.

Kalau ada yang ingin dibantah dari sembilan keputusan di §19, sekarang
waktunya — setelah rencana kerja ditulis, mengubahnya jauh lebih mahal.
