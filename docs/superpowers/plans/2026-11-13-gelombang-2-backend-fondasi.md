# Gelombang 2 — Backend Fondasi

**Tanggal:** 2026-11-13
**Spec:** `docs/superpowers/specs/2026-11-13-marketplace-short-video-design.md` (§8, §10, §11, §12)
**Prasyarat:** Gelombang 1 selesai (`ae772ed`), 22 rute hidup dengan data contoh.

---

## Sasaran gelombang ini

Tiga hal, tidak lebih:

1. **Skema lengkap berdiri.** Semua tabel di §11 ada di MySQL, dengan relasi,
   indeks, dan batasan yang benar. Skema ditulis utuh sekarang karena sudah
   dirancang lengkap dan diperiksa dua kali; migrasi tambal-sulam nanti lebih
   mahal daripada menulisnya sekali dengan benar.
2. **Identitas bekerja.** Daftar, masuk, keluar, sesi, peran, dan Google.
   Endpoint `/api/v1/auth/*` hidup dan diuji.
3. **Frontend berhenti berbohong.** `src/mocks/*` dihapus. Setiap layar Gelombang 1
   membaca API sungguhan lewat TanStack Query. Kalau API mati, layar menampilkan
   keadaan galat, bukan data palsu.

Yang **tidak** dikerjakan di sini: katalog (G3), percakapan/penawaran/order (G4),
verifikasi/sengketa (G5). Tabelnya ada, perilakunya belum.

---

## Keputusan yang mengikat gelombang ini

1. **MySQL, bukan SQLite.** `.env` diganti. Alasan di §12.3: hindari kejutan tipe
   dan perilaku query saat pindah produksi. Tes tetap SQLite in-memory untuk
   kecepatan, dengan catatan di §12.7.
2. **Sanctum cookie stateful, bukan token.** SPA satu domain; cookie httpOnly
   lebih aman daripada token di localStorage. `SANCTUM_STATEFUL_DOMAINS` diisi
   `localhost:5173` dan `127.0.0.1:5173`.
3. **Tanpa Spatie permission.** Tiga peran = satu kolom `role`. Izin halus di
   Policy per model. §8 sudah menetapkan ini.
4. **`role` sebagai enum string, bukan angka.** Angka butuh peta di kepala
   setiap pembaca; string terbaca di query dan di log.
5. **Semua endpoint di bawah `/api/v1`.** `/api` disisakan untuk kesehatan dan
   masa depan. Versi di path, bukan header.
6. **Galat API selalu berbentuk sama.** `{ message, errors? }` dengan kode status
   yang benar. Frontend tidak perlu menebak.
7. **Seed memakai data yang sama dengan mocks.** Supaya layar Gelombang 1 tampak
   identik setelah disambungkan — perbedaan visual jadi sinyal bug, bukan noise.
8. **Tidak ada endpoint yang mengembalikan lebih dari yang dibutuhkan layar.**
   Tanpa `toArray()` polos. API Resource per entitas.
9. **Verifikasi email wajib untuk daftar manual**, dilewati untuk Google (§9.1).
   Tanpa ini, alamat palsu bisa membanjiri sistem.
10. **Rate limit di RouteServiceProvider, bukan di controller.** §12.6:
    masuk 5/menit, daftar 3/jam, pesan 30/menit, penawaran 20/jam.

---

## Urutan tugas

Sepuluh tugas. Tiap tugas: tes gagal dulu, baru implementasi, lalu commit.
Tidak ada tugas yang meninggalkan repo dalam keadaan tidak bisa dijalankan.

### Tugas 1 — Fondasi backend: dependensi, konfigurasi, dan health check

**Berkas:**
- Ubah: `.env`, `.env.example`, `composer.json`, `bootstrap/app.php`, `routes/web.php`
- Buat: `routes/api.php`, `app/Http/Controllers/Api/V1/HealthController.php`
- Buat: `tests/Feature/Api/HealthTest.php`

**Langkah:**
1. Tulis tes: `GET /api/v1/health` → 200, `{status: 'ok', version, database: 'ok'}`.
2. Pasang `laravel/sanctum` dan `laravel/socialite`.
3. Ganti `.env`: `DB_CONNECTION=mysql`, `DB_DATABASE=videomarket`,
   `DB_USERNAME=videomarket`, `APP_URL=http://localhost:8000`,
   `SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173`,
   `SESSION_DOMAIN=localhost`, `GOOGLE_CLIENT_ID=` (kosong).
4. Daftarkan `routes/api.php` dengan prefix `api` di `bootstrap/app.php`.
5. Health controller: cek `DB::select('select 1')`, kembalikan versi aplikasi.
6. `php artisan migrate` di MySQL — tiga migrasi bawaan Laravel harus jalan.

**Selesai bila:** tes hijau, `migrate` sukses di MySQL, `curl /api/v1/health`
mengembalikan `database: ok`.

---

### Tugas 2 — Migrasi skema lengkap

**Berkas:** `database/migrations/*` (19 tabel baru, urut dependensi)

**Urutan wajib** (karena foreign key):
```
1  users (ubah bawaan: role, google_id, avatar, status, phone)
2  provider_profiles
3  provider_documents
4  categories (self-referencing parent_id)
5  services
6  portfolio_items
7  conversations (UNIQUE customer_id+provider_id)
8  messages
9  offers
10 orders (offer_id, parent_order_id, snapshot json)
11 order_events
12 payments
13 deliveries
14 escalations
15 reviews (UNIQUE order_id)
16 disputes
17 dispute_decisions
18 dispute_attachments
19 audit_logs
20 settings
```

**Aturan penulisan migrasi:**
- Semua uang: `decimal(14,2)`, bukan float. Rupiah tidak punya sen yang berarti,
  tapi kolom desimal mencegah galat pembulatan saat SUM.
- Semua JSON: tipe `json` native MySQL 8, bukan `text` yang diparse manual.
- `status` dan `role`: `string` dengan indeks, bukan `enum` MySQL — enum sulit
  diubah dan Laravel tidak memvalidasinya.
- Setiap foreign key punya `onDelete` eksplisit. Tidak ada `cascade` untuk
  `users` — penghapusan akun tidak boleh menghapus riwayat order.
- Indeks pada: `orders.code`, `offers.code`, `conversations.code`,
  `disputes.code` (unik), `messages.conversation_id+created_at`,
  `orders.customer_id+status`, `orders.provider_id+status`,
  `audit_logs.target_type+target_id`.
- `snapshot` di orders: `json` NOT NULL — order tanpa snapshot tidak sah.
- Tidak ada `softDeletes` kecuali `services` (penyedia bisa menarik layanan
  tanpa menghapus riwayat order yang merujuknya).

**Selesai bila:** `php artisan migrate:fresh` sukses, `migrate:rollback` juga
sukses (migrasi harus bisa dibalik), dan `SHOW CREATE TABLE orders` menunjukkan
foreign key + indeks yang benar.

---

### Tugas 3 — Model dan relasi

**Berkas:** `app/Models/*` (17 model)

**Isi tiap model:**
- `$fillable` eksplisit — tidak ada `$guarded = []`.
- `$casts` untuk tanggal, json, dan desimal.
- Relasi dua arah yang dipakai layar: `Order::customer()`, `Order::provider()`,
  `Order::events()`, `Conversation::messages()`, `Offer::order()`,
  `User::providerProfile()`, `Category::children()`, `Category::parent()`.
- Scope yang mengungkapkan aturan: `Order::aktif()`, `Order::terlambat()`,
  `Offer::berlaku()` (status `terkirim` dan belum kedaluwarsa).
- Accessor: `User::inisial`, `Order::sisaHari`.

**Tes:** `tests/Feature/Model/RelasiTest.php` — setiap relasi utama diuji dengan
data yang benar-benar dibuat, bukan dengan mock. Termasuk: hapus percakapan
tidak menghapus order; hapus layanan tidak menghapus order (karena snapshot).

**Selesai bila:** relasi hijau, factory tersedia untuk semua model.

---

### Tugas 4 — Factory dan seeder dari data mocks

**Berkas:**
- `database/factories/*` (12 factory)
- `database/seeders/{DatabaseSeeder,UserSeeder,CategorySeeder,ServiceSeeder,ConversationSeeder,OrderSeeder,DisputeSeeder}.php`

**Aturan:**
- Seeder menyalin **persis** data di `frontend/src/mocks/`: delapan order di tujuh
  status (kode A7K2, B3M9, C8P4, …), lima kategori induk dengan anak, layanan
  milik u-3, dua penawaran, dua sengketa, empat akun (u-0 super admin, u-1
  pelanggan, u-3 penyedia, admin).
- Password semua akun contoh: `password`. Dicatat di README backend.
- Factory memakai `fake('id_ID')` supaya kota dan nama masuk akal.
- Seeder idempoten: `firstOrCreate` berdasarkan email/kode, bukan `create` polos.
  Menjalankan `db:seed` dua kali tidak boleh menggandakan data.

**Selesai bila:** `migrate:fresh --seed` menghasilkan tepat 8 order, 5 kategori
induk, 2 sengketa; dijalankan dua kali tetap angka yang sama.

---

### Tugas 5 — Autentikasi: daftar, masuk, keluar, sesi

**Berkas:**
- Buat: `app/Http/Controllers/Api/V1/Auth/RegisterController.php`,
  `LoginController.php`, `LogoutController.php`, `SessionController.php`
- Buat: `app/Http/Requests/Auth/{RegisterRequest,LoginRequest}.php`
- Buat: `app/Http/Resources/UserResource.php`
- Buat: `tests/Feature/Api/Auth/*.php`

**Perilaku:**
- `POST /api/v1/auth/register` — nama, email, password (min 8, `confirmed`),
  `setuju` (wajib true). Membuat user `role=user`, `status=aktif`, kirim
  verifikasi email, langsung login (sesi aktif).
- `POST /api/v1/auth/login` — email + password. Gagal → 422 dengan pesan
  Indonesia, bukan 401 polos. Akun `ditangguhkan` → 403 dengan alasan.
- `POST /api/v1/auth/logout` — hapus sesi, 204.
- `GET /api/v1/auth/me` — user + `provider_profile` bila ada + `permissions`
  ringkas (bisa_jual, bisa_admin).
- Rate limit: daftar 3/jam per IP, masuk 5/menit per IP+email.

**Tes wajib:** password salah tidak membocorkan apakah email terdaftar; user
`ditangguhkan` tidak bisa masuk; `/me` tanpa sesi → 401; daftar dengan email
duplikat → 422 dengan galat di field `email`.

**Selesai bila:** semua tes hijau, dan `curl` dengan cookie jar berhasil
daftar → `/me` → logout → `/me` 401.

---

### Tugas 6 — Google OAuth

**Berkas:**
- Buat: `app/Http/Controllers/Api/V1/Auth/GoogleController.php`
- Buat: `tests/Feature/Api/Auth/GoogleTest.php`

**Perilaku (§12.4, §9.1):**
- `GET /api/v1/auth/google/redirect` → redirect ke Google. Kalau
  `GOOGLE_CLIENT_ID` kosong → 503 dengan pesan "Masuk dengan Google belum
  dikonfigurasi", bukan redirect rusak.
- `GET /api/v1/auth/google/callback` → cari user by `google_id`, lalu by email.
  Email sudah ada tanpa `google_id` → **tautkan langsung** (Google menjamin
  kepemilikan email). Belum ada → buat user baru, `email_verified_at` terisi,
  `role=user`. Lalu redirect ke `FRONTEND_URL/auth/callback`.
- Tes memakai `Socialite::fake()`, bukan jaringan sungguhan.

**Selesai bila:** tiga jalur teruji (baru, tautkan, sudah ada) dan jalur
tanpa kredensial mengembalikan 503.

---

### Tugas 7 — Peran dan Policy

**Berkas:**
- Buat: `app/Http/Middleware/EnsureRole.php`
- Buat: `app/Policies/{OrderPolicy,ConversationPolicy,OfferPolicy,ServicePolicy,DisputePolicy,UserPolicy,CategoryPolicy}.php`
- Buat: `tests/Feature/Policy/*.php`

**Aturan (§8):**
- `admin` dan `super_admin` boleh verifikasi, menengahi, kelola kategori.
- Hanya `super_admin` boleh mengelola admin dan mengubah pengaturan situs.
- `admin` boleh **membaca** audit log, tidak boleh menghapus.
- Policy memeriksa kepemilikan: user hanya membaca order/percakapan miliknya.
- Middleware `role:admin,super_admin` untuk rute admin; `role:super_admin` untuk
  rute pengaturan.
- **Tidak ada pengecekan peran di controller** (§12.6). Kalau ada `if
  ($user->role === 'admin')` di controller, itu bug.

**Tes wajib:** user A tidak bisa membaca order user B (403, bukan 404 — supaya
tidak membocorkan keberadaan); admin tidak bisa mengangkat super admin; admin
tidak bisa mengubah pengaturan.

**Selesai bila:** semua tes otorisasi hijau dan `grep -r "role ===" app/Http/Controllers`
kosong.

---

### Tugas 8 — API Resource dan endpoint baca untuk layar Gelombang 1

**Berkas:**
- Buat: `app/Http/Resources/*` (User, ProviderProfile, Service, Category, Order,
  OrderEvent, Offer, Conversation, Message, Dispute, Payment)
- Buat: controller baca: `OrderController@index/show`, `ConversationController@index/show`,
  `OfferController@index`, `ServiceController@index/show`,
  `CategoryController@index`, admin: `Admin/{OverviewController,VerificationController,
  DisputeController,UserController,CategoryController}`
- Buat: `tests/Feature/Api/BacaTest.php`

**Bentuk respons harus cocok dengan `frontend/src/types/`.** Kalau frontend
mengharapkan `price` sebagai angka, API mengirim angka — bukan string desimal.
Konversi di Resource, bukan di frontend.

**Selesai bila:** setiap endpoint yang dipakai layar Gelombang 1 punya tes yang
memeriksa bentuk JSON, bukan hanya status 200.

---

### Tugas 9 — Frontend disambungkan ke API

**Berkas:**
- Hapus: `frontend/src/mocks/*` (kecuali tipe yang sudah dipindah)
- Buat: `frontend/src/lib/api.ts` — klien fetch dengan `credentials: 'include'`,
  CSRF cookie, penanganan 401/422/403 terpusat
- Buat: `frontend/src/features/*/queries.ts` — hook TanStack Query per entitas
- Ubah: setiap halaman yang membaca mocks → hook
- Ubah: `LoginForm`, `RegisterForm` → mutasi sungguhan
- Buat: `frontend/src/features/auth/AuthProvider.tsx` — konteks sesi dari `/me`
- Ubah: `router.tsx` — rute terlindungi memakai loader/guard sesi

**Aturan:**
- Tidak ada `useEffect` untuk mengambil data. TanStack Query saja.
- Keadaan memuat memakai `Skeleton` yang sudah ada, bukan layar kosong.
- Keadaan galat: kalimat + tombol coba lagi. Tidak ada data palsu sebagai
  pengganti.
- 401 di tengah jalan → arahkan ke `/masuk?lanjut=<path>`.
- Tombol yang belum tersambung tetap `disabled` dengan komentar gelombangnya —
  Gelombang 2 tidak mengaktifkan unggah, kirim pesan, atau setujui verifikasi.

**Selesai bila:** `grep -r "from '@/mocks'" frontend/src` kosong, semua tes
frontend hijau, dan dengan server Laravel mati layar menampilkan galat yang
terbaca.

---

### Tugas 10 — Pemeriksaan akhir Gelombang 2

1. `php artisan test` — semua hijau.
2. `npx vitest run` + `npm run build` — hijau, nol peringatan.
3. `php artisan migrate:fresh --seed` di MySQL — sukses.
4. Jalankan dua server (Laravel :8000, Vite :5173). Sisir 22 rute di dua mode:
   tidak ada galat konsol, tidak ada layar kosong, tidak ada data contoh yang
   tersisa.
5. Uji alur nyata dengan cookie jar: daftar → verifikasi tampil → `/me` →
   dasbor memuat data dari API → logout → dasbor menolak.
6. `README.md` backend: cara menjalankan, akun seeder, peta endpoint.
7. Commit.

---

## Risiko yang sudah diketahui

| Risiko | Penanganan |
|---|---|
| CORS/Cookie Sanctum salah setel → sesi hilang | Uji dengan `curl -c/-b` sebelum menyentuh frontend |
| MySQL 8 mode ketat menolak `decimal` tanpa presisi | Semua kolom uang ditulis `decimal(14,2)` eksplisit |
| Migrasi tidak bisa di-rollback | Tugas 2 mensyaratkan `migrate:rollback` diuji |
| Frontend memanggil API sebelum seeder jalan | Tugas 9 dijalankan setelah Tugas 4 hijau |
| `frontend/src/types/` dan Resource melenceng | Resource punya tes bentuk JSON, bukan hanya status |
| Rate limit memblokir tes sendiri | Tes memakai `withoutMiddleware` hanya untuk tes yang bukan soal rate limit |

---

## Yang ditunda ke gelombang berikutnya

- Katalog: pencarian, saringan, profil publik (G3).
- Percakapan, penawaran, order state machine, pembayaran, penyerahan (G4).
- Verifikasi, sengketa, keputusan, audit, penangguhan, pengaturan situs (G5).
- Unggahan berkas (G4) — Gelombang 2 hanya menyiapkan kolom dan disk.
- Notifikasi email (G4) — Gelombang 2 hanya menyiapkan `Mail` terkonfigurasi.
