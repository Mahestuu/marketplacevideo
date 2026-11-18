# Gelombang 4 — Percakapan dan Transaksi: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) atau superpowers:executing-plans untuk mengerjakan rencana ini tugas demi tugas. Langkah memakai kotak centang (`- [ ]`).

**Goal:** Membuat situs ini berguna — percakapan yang bisa dipakai bernegosiasi, penawaran yang mengikat, order yang berjalan dari pembayaran sampai ulasan, dengan setiap perpindahan status tercatat sebagai bukti.

**Architecture:** Backend menambahkan lapisan tulis di atas skema yang sudah ada sejak Gelombang 2 (28 tabel, nol endpoint tulis transaksi). Semua perpindahan status order lewat satu service `MesinOrder` yang menulis `order_events` dalam transaksi database yang sama — tidak ada kolom status yang diubah langsung dari controller. Frontend menambahkan halaman percakapan dua sisi (customer dan penyedia berbagi komponen), halaman order dengan tombol yang hanya muncul bila Policy mengizinkan, dan polling 5 detik tanpa WebSocket.

**Tech Stack:** Laravel 12.72 + MySQL 8 + Sanctum (sesi cookie), React 19 + Vite 8 + TanStack Query 5 + RHF/Zod 4 + Tailwind 4, PHPUnit (backend) + Vitest/RTL (frontend).

**Spec:** `docs/superpowers/specs/2026-11-13-marketplace-short-video-design.md` §9.4–9.7, §10.2 j–u, §11; `docs/superpowers/specs/2026-11-18-marketplace-editor-portofolio-design.md` §17

## Global Constraints

- UI berbahasa Indonesia; nama variabel, tipe, kelas, dan kolom berbahasa Inggris.
- Setiap balasan kerja diawali `[L]`.
- Nilai heksadesimal **hanya** di `frontend/src/styles/theme.css`. Satu-satunya pengecualian tetap `GoogleButton` (warna merek Google).
- Aksen membawa arti: cyan = terverifikasi/bukti, emerald = selesai/dibayar, amber = terlambat/menunggu, purple = penawaran/uang, merah = bahaya/ditangguhkan.
- Glass hanya pada permukaan besar — bukan tiap baris tabel atau gelembung chat.
- Tidak ada `any` di TypeScript, `strict: true`.
- Setiap layar layak di 375 px tanpa gulir horizontal.
- `prefers-reduced-motion` mematikan semua denyut/angkat.
- Tombol yang belum tersambung wajib `disabled` **dan** berkomentar menyebut gelombangnya.
- Tidak ada WebSocket. Polling 5 detik saat tab aktif; kirim optimistis.
- Pesan maksimal 2.000 karakter; satu lampiran per pesan (gambar/PDF/zip, maks 25 MB); rate limit 30/menit dan 200/jam per akun.
- Lampiran disimpan privat, diakses lewat rute ber-otorisasi — **bukan** URL publik.
- Penawaran kedaluwarsa 7 hari.
- `snapshot` dan `price` pada order **tidak pernah** berubah setelah order terbentuk.
- Tidak ada escrow. Platform pihak ketiga pemegang bukti.
- Tidak memblokir nomor telepon atau tautan luar di chat.
- Seeder idempoten dan menyalin persis angka yang sudah ada (10 user, 6 penyedia, 5 layanan, 7 karya, 5 percakapan, 8 order, 2 sengketa).

## Review Focus

Lima kelas masukan yang spec tidak sebut tapi akan ditemui orang sungguhan, paling mungkin lebih dulu:

1. **Dua orang menekan "Terima" pada penawaran yang sama dalam detik yang sama.** Yang diharapkan: satu order terbentuk, yang kedua mendapat 409 dengan kalimat jelas — bukan dua order atau galat 500.
2. **Penyedia mengunggah bukti bayar alih-alih customer, atau customer mengunggah dua kali untuk order yang sama.** Yang diharapkan: peran salah ditolak Policy; unggahan kedua menambah baris pembayaran, bukan menimpa, dan sisa tagihan dihitung benar.
3. **Pesan dikirim saat tab lama terbuka dan percakapan sudah diarsipkan 60 hari.** Yang diharapkan: percakapan kembali `aktif` otomatis, pesan tetap terkirim.
4. **Customer menekan "Minta revisi" pada detik terakhir revisi terakhir, lalu penyedia mengirim hasil.** Yang diharapkan: `revision_used` naik saat minta (bukan saat kirim), `deadline_at` bergeser `revision_days`, dan tombol minta revisi hilang setelah batas.
5. **Percakapan dibuka untuk editor yang belum terverifikasi.** Yang diharapkan: chat tetap jalan, tapi tombol "Kirim penawaran" nonaktif dengan alasan yang terbaca — bukan hilang tanpa penjelasan.

---

## Peta Berkas

**Backend — baru:**
- `app/Services/MesinOrder.php` — satu-satunya tempat status order berubah.
- `app/Services/LinimasaPercakapan.php` — menggabungkan pesan + penawaran jadi satu linimasa terurut.
- `app/Http/Controllers/Api/V1/Chat/PesanController.php` — kirim pesan, tandai dibaca, unggah lampiran.
- `app/Http/Controllers/Api/V1/Chat/PenawaranController.php` — kirim, terima, tolak penawaran.
- `app/Http/Controllers/Api/V1/Chat/MulaiPercakapanController.php` — buka thread dari halaman layanan.
- `app/Http/Controllers/Api/V1/Order/OrderTulisController.php` — bukti bayar, konfirmasi, kirim hasil, setujui, minta revisi, batal.
- `app/Http/Controllers/Api/V1/Order/UlasanController.php` — kirim ulasan, balas ulasan.
- `app/Http/Requests/` — `KirimPesanRequest`, `KirimPenawaranRequest`, `UnggahBuktiRequest`, `KirimHasilRequest`, `MintaRevisiRequest`, `UlasanRequest`.
- `app/Services/PenyimpananLampiran.php` — simpan lampiran privat, sajikan lewat controller ber-otorisasi.
- `app/Console/Commands/KedaluwarsaPenawaran.php` — penawaran 7 hari.
- `app/Console/Commands/SelesaikanOrderTerlantar.php` — `menunggu_tinjauan` 14 hari.
- `app/Console/Commands/ArsipkanPercakapan.php` — 60 hari tanpa pesan.

**Backend — diubah:**
- `routes/api.php` — +18 endpoint.
- `routes/console.php` — jadwal tiga command harian.
- `app/Policies/ConversationPolicy.php` — tambah `mulai()`, `kirimPenawaran()`.
- `app/Policies/OrderPolicy.php` — tambah `unggahBukti()`, `beriUlasan()`.
- `app/Models/Conversation.php` — `kodeUnik()`, `aktifkanKembali()`.
- `app/Models/Order.php` — `sisaTagihan()`, `bisaBatal()`.
- `app/Models/Offer.php` — `tandaiDigantikan()`, scope `kedaluwarsa()`.

**Frontend — baru:**
- `src/types/percakapan.ts` — `Pesan`, `Penawaran`, `LinimasaItem`, `Brief`.
- `src/lib/usePercakapan.ts` — query + mutation + polling 5 detik.
- `src/lib/useOrderTulis.ts` — mutation order.
- `src/features/percakapan/` — `GelembungPesan`, `KartuPenawaran`, `KotakTulis`, `KartuBrief`, `PemilihBrief`, `BannerBukti`.
- `src/features/order/` — `PanelPembayaran`, `PanelPenyerahan`, `PanelRevisi`, `KotakUlasan`.
- `src/pages/percakapan/PercakapanIndexPage.tsx` — daftar thread.
- `src/pages/percakapan/PercakapanPage.tsx` — thread dua sisi.

**Frontend — diubah:**
- `src/router.tsx` — rute `/pesan`, `/pesan/:code`, `/order/:code/ulasan`.
- `src/lib/data.ts` — hook lama tetap, hook baru di berkas sendiri.
- `src/pages/customer/CustomerOrderPage.tsx` — tombol aksi nyata menggantikan placeholder.
- `src/pages/public/LayananDetailPage.tsx` — "Mulai percakapan" tersambung.
- `src/components/layout/Sidebar.tsx` — menu Pesan.
- `DESIGN.md` — alasan keputusan visual gelombang ini.

---

### Task 1: Skema pendukung — kode percakapan, lampiran, dan indeks

**Files:**
- Create: `database/migrations/2026_11_19_000100_tambah_kolom_transaksi.php`
- Create: `database/factories/PaymentFactory.php`, `database/factories/DeliveryFactory.php`, `database/factories/ReviewFactory.php`
- Modify: `app/Models/Payment.php`, `app/Models/Delivery.php`, `app/Models/Review.php` — tambah `HasFactory` dan `$fillable` yang hilang
- Test: `tests/Feature/Model/SkemaTransaksiTest.php`

**Interfaces:**
- Produces: kolom `messages.attachment_size` (int), `conversations.last_message_preview` (varchar 160), `orders.payment_due_at` (timestamp null), `offers.replaced_by_id` (bigint null). Indeks `messages(conversation_id, created_at)`.
- Produces: `Payment::factory()`, `Delivery::factory()`, `Review::factory()` — dipakai Task 7, 8, 9.
- Produces: `ProviderProfile` sudah punya `rating_avg` (decimal 3,2) dan `review_count` (int unsigned) sejak Gelombang 2 — tidak perlu migrasi baru untuk rating.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Model/SkemaTransaksiTest.php
public function test_kolom_transaksi_ada(): void
{
    foreach ([
        ['messages', 'attachment_size'],
        ['conversations', 'last_message_preview'],
        ['orders', 'payment_due_at'],
        ['offers', 'replaced_by_id'],
    ] as [$tabel, $kolom]) {
        $this->assertTrue(
            Schema::hasColumn($tabel, $kolom),
            "kolom {$tabel}.{$kolom} tidak ada"
        );
    }
}

public function test_indeks_linimasa_ada(): void
{
    $indeks = collect(Schema::getIndexes('messages'))
        ->firstWhere('name', 'messages_conversation_id_created_at_index');
    $this->assertNotNull($indeks, 'indeks linimasa tidak ada');
}

public function test_factory_transaksi_bisa_dipakai(): void
{
    $bayar = Payment::factory()->create();
    $kirim = Delivery::factory()->create();
    $ulasan = Review::factory()->create();

    $this->assertNotNull($bayar->order_id);
    $this->assertSame(1, $kirim->version);
    $this->assertGreaterThanOrEqual(1, $ulasan->rating);
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=SkemaTransaksiTest`
Expected: FAIL — `kolom messages.attachment_size tidak ada`.

- [ ] **Step 3: Tulis migrasi dan tiga factory**

Empat `Schema::table()` dalam satu `up()`. `last_message_preview` diisi ulang dari pesan terakhir oleh controller pesan, bukan trigger. `payment_due_at` diisi saat order masuk `menunggu_pembayaran` (harga + 3 hari), dipakai untuk penanda terlambat eskalasi.

Tiga factory baru mengikuti pola `OfferFactory` yang sudah ada: `PaymentFactory` (order `Order::factory()`, `amount` = harga order, `method` `transfer`), `DeliveryFactory` (`version` 1, `file_path` URL contoh), `ReviewFactory` (`rating` 5, `body` kalimat pendek). Tambahkan `HasFactory` pada `Payment`, `Delivery`, `Review` dan lengkapi `$fillable` masing-masing sesuai kolom di migrasi Gelombang 2.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan migrate && php artisan test --filter=SkemaTransaksiTest`
Expected: PASS (3 tes).

- [ ] **Step 5: Commit**

```bash
git add database/migrations/2026_11_19_000100_tambah_kolom_transaksi.php tests/Feature/Model/SkemaTransaksiTest.php
git commit -m "feat(skema): kolom lampiran, cuplikan pesan, dan tenggat bayar"
```

---

### Task 2: `MesinOrder` — satu-satunya pintu perubahan status

**Files:**
- Create: `app/Services/MesinOrder.php`
- Test: `tests/Feature/Service/MesinOrderTest.php`

**Interfaces:**
- Consumes: `Order::AKTIF`, `Order::MENUNGGU_PEMBAYARAN` dst dari Gelombang 2.
- Produces:
  - `MesinOrder::pindah(Order $order, string $ke, ?User $oleh = null, ?string $catatan = null): Order`
  - `MesinOrder::TRANSISI` — array `from => [to, ...]`
  - Melempar `TransisiTidakSah` (extends `RuntimeException`) bila transisi tidak ada di peta.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Service/MesinOrderTest.php
public function test_transisi_sah_menulis_event(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);
    $oleh = $order->customer;

    $hasil = app(MesinOrder::class)->pindah($order, Order::MENUNGGU_KONFIRMASI, $oleh, 'bukti diunggah');

    $this->assertSame(Order::MENUNGGU_KONFIRMASI, $hasil->status);
    $this->assertDatabaseHas('order_events', [
        'order_id' => $order->id,
        'from_status' => Order::MENUNGGU_PEMBAYARAN,
        'to_status' => Order::MENUNGGU_KONFIRMASI,
        'actor_id' => $oleh->id,
        'note' => 'bukti diunggah',
    ]);
}

public function test_transisi_tidak_sah_ditolak(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI]);

    $this->expectException(TransisiTidakSah::class);
    app(MesinOrder::class)->pindah($order, Order::DIKERJAKAN);
}

public function test_event_dan_status_dalam_satu_transaksi(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);

    DB::beginTransaction();
    try {
        app(MesinOrder::class)->pindah($order, Order::MENUNGGU_KONFIRMASI);
        DB::rollBack();
    } catch (Throwable) {
        DB::rollBack();
    }

    $this->assertSame(Order::MENUNGGU_PEMBAYARAN, $order->fresh()->status);
    $this->assertDatabaseCount('order_events', 0);
}

public function test_selesai_tidak_bisa_kembali_ke_dikerjakan(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI]);
    $this->assertFalse(MesinOrder::boleh($order, Order::DIKERJAKAN));
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=MesinOrderTest`
Expected: FAIL — class `MesinOrder` not found.

- [ ] **Step 3: Implementasi**

Peta transisi persis mengikuti diagram §9.5 dan aturan §10.2 j:

```
menunggu_pembayaran  → menunggu_konfirmasi, dibatalkan
menunggu_konfirmasi  → dikerjakan, menunggu_pembayaran (tolak), dibatalkan
dikerjakan           → menunggu_tinjauan
revisi               → menunggu_tinjauan
menunggu_tinjauan    → selesai, revisi
selesai              → menunggu_tinjauan (sengketa 7 hari saja)
dibatalkan           → (terminal)
```

`pindah()` memakai `DB::transaction`, mengunci baris (`lockForUpdate`), memeriksa peta, menulis `order_events`, memperbarui `orders.status`, dan mengisi `completed_at` bila `$ke === SELESAI`. `boleh()` statis untuk dibaca Policy tanpa efek samping.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=MesinOrderTest`
Expected: PASS (4 tes).

- [ ] **Step 5: Commit**

```bash
git add app/Services/MesinOrder.php tests/Feature/Service/MesinOrderTest.php
git commit -m "feat(order): mesin status dengan event log dalam satu transaksi"
```

---

### Task 3: Kirim pesan dan tandai dibaca

**Files:**
- Create: `app/Http/Controllers/Api/V1/Chat/PesanController.php`, `app/Http/Requests/KirimPesanRequest.php`
- Modify: `routes/api.php`, `app/Policies/ConversationPolicy.php`
- Test: `tests/Feature/Api/PesanTest.php`

**Interfaces:**
- Consumes: `ConversationPolicy::kirim()` (sudah ada).
- Produces: `POST /api/v1/conversations/{code}/messages` → `MessageResource`; `POST /api/v1/conversations/{code}/read` → `{ "dibaca": 12 }`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/PesanTest.php
public function test_pihak_percakapan_bisa_kirim_pesan(): void
{
    $c = Conversation::factory()->create();
    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'Halo, masih tersedia?'])
        ->assertCreated()
        ->assertJsonPath('data.body', 'Halo, masih tersedia?');

    $this->assertNotNull($c->fresh()->last_message_at);
    $this->assertSame('Halo, masih tersedia?', $c->fresh()->last_message_preview);
}

public function test_orang_luar_tidak_bisa_kirim(): void
{
    $c = Conversation::factory()->create();
    $this->actingAs(User::factory()->create())
        ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'halo'])
        ->assertForbidden();
}

public function test_pesan_kosong_ditolak(): void
{
    $c = Conversation::factory()->create();
    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => '   '])
        ->assertUnprocessable();
}

public function test_pesan_lebih_2000_karakter_ditolak(): void
{
    $c = Conversation::factory()->create();
    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => str_repeat('a', 2001)])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('body');
}

public function test_percakapan_diarsipkan_kembali_aktif_saat_ada_pesan(): void
{
    $c = Conversation::factory()->create(['status' => Conversation::DITUTUP]);
    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'halo lagi'])
        ->assertCreated();

    $this->assertSame(Conversation::AKTIF, $c->fresh()->status);
}

public function test_tandai_dibaca_hanya_pesan_pihak_lain(): void
{
    $c = Conversation::factory()->create();
    Message::factory()->count(3)->create([
        'conversation_id' => $c->id,
        'sender_id' => $c->provider_id,
        'read_at' => null,
    ]);

    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/read")
        ->assertOk()
        ->assertJsonPath('dibaca', 3);

    $this->assertSame(0, Message::whereNull('read_at')->count());
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=PesanTest`
Expected: FAIL — 404 pada rute.

- [ ] **Step 3: Implementasi**

`KirimPesanRequest`: `body` required, `max:2000`, ditolak bila hanya spasi (`after()` memeriksa `trim`). Controller memeriksa `authorize('kirim', $percakapan)`, menulis pesan, memperbarui `last_message_at` + `last_message_preview` (160 karakter pertama), dan memanggil `Conversation::aktifkanKembali()` bila status `ditutup`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=PesanTest`
Expected: PASS (6 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(chat): kirim pesan, cuplikan terakhir, dan tanda dibaca"
```

---

### Task 4: Mulai percakapan dari halaman layanan

**Files:**
- Create: `app/Http/Controllers/Api/V1/Chat/MulaiPercakapanController.php`
- Modify: `routes/api.php`, `app/Policies/ConversationPolicy.php`, `app/Models/Conversation.php`
- Test: `tests/Feature/Api/MulaiPercakapanTest.php`

**Interfaces:**
- Produces: `POST /api/v1/conversations` body `{ serviceId?: int }` → `{ code, dibuat: bool, draft: string|null }`.
- Produces: `Conversation::kodeUnik(): string` — 4 karakter alfanumerik besar, unik.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/MulaiPercakapanTest.php
public function test_percakapan_baru_dibuat_dengan_pesan_sistem(): void
{
    $layanan = Service::factory()->create(['title' => 'Edit TikTok 30 detik']);
    $customer = User::factory()->create();

    $res = $this->actingAs($customer)
        ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
        ->assertCreated()
        ->assertJsonPath('dibuat', true);

    $c = Conversation::firstWhere('code', $res->json('code'));
    $this->assertSame($customer->id, $c->customer_id);
    $this->assertSame($layanan->provider_id, $c->provider_id);
    $this->assertDatabaseHas('messages', [
        'conversation_id' => $c->id,
        'type' => 'sistem',
    ]);
    $this->assertStringContainsString('Edit TikTok 30 detik', Message::first()->body);
}

public function test_percakapan_lama_tidak_ditambah_pesan_sistem(): void
{
    $c = Conversation::factory()->create();
    $layanan = Service::factory()->create(['provider_id' => $c->provider_id]);

    $this->actingAs($c->customer)
        ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
        ->assertOk()
        ->assertJsonPath('dibuat', false)
        ->assertJsonPath('code', $c->code);

    $this->assertSame(0, Message::where('conversation_id', $c->id)->count());
}

public function test_draft_memuat_judul_layanan_saat_percakapan_sudah_ada(): void
{
    $c = Conversation::factory()->create();
    $layanan = Service::factory()->create(['provider_id' => $c->provider_id, 'title' => 'Reels 15 detik']);

    $res = $this->actingAs($c->customer)
        ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);

    $this->assertStringContainsString('Reels 15 detik', $res->json('draft'));
}

public function test_tidak_bisa_membuka_percakapan_dengan_diri_sendiri(): void
{
    $layanan = Service::factory()->create();
    $this->actingAs($layanan->provider)
        ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
        ->assertStatus(422);
}

public function test_klik_ganda_tidak_membuat_dua_thread(): void
{
    $c = Conversation::factory()->create();
    $layanan = Service::factory()->create(['provider_id' => $c->provider_id]);

    $this->actingAs($c->customer)->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);
    $this->actingAs($c->customer)->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);

    $this->assertSame(1, Conversation::where('customer_id', $c->customer_id)
        ->where('provider_id', $c->provider_id)->count());
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=MulaiPercakapanTest`
Expected: FAIL — 404.

- [ ] **Step 3: Implementasi**

Cari `Conversation::where(customer_id, provider_id)->first()`. Ada → kembalikan 200 dengan `dibuat: false` dan `draft` berisi `"Halo, saya tertarik dengan {judul}"` bila `serviceId` dikirim. Tidak ada → `firstOrCreate` (unique index menahan klik ganda), sisipkan pesan `sistem`, kembalikan 201. Tolak bila `provider_id === $user->id` (422, "Tidak bisa membuka percakapan dengan diri sendiri.").

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=MulaiPercakapanTest`
Expected: PASS (5 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(chat): buka percakapan dari layanan dengan pesan sistem"
```

---

### Task 5: Kirim, terima, dan tolak penawaran

**Files:**
- Create: `app/Http/Controllers/Api/V1/Chat/PenawaranController.php`, `app/Http/Requests/KirimPenawaranRequest.php`
- Modify: `routes/api.php`, `app/Policies/ConversationPolicy.php`, `app/Models/Offer.php`
- Test: `tests/Feature/Api/PenawaranTulisTest.php`

**Interfaces:**
- Consumes: `MesinOrder` (Task 2) untuk membentuk order dari penerimaan.
- Produces:
  - `POST /api/v1/conversations/{code}/offers` → `OfferResource` 201
  - `POST /api/v1/offers/{code}/accept` → `{ orderCode: string }`
  - `POST /api/v1/offers/{code}/reject` body `{ reason?: string }` → `OfferResource`
- Produces: `ConversationPolicy::kirimPenawaran(User, Conversation): bool` — penyedia, terverifikasi, tidak ditangguhkan, tidak ada sengketa terbuka.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/PenawaranTulisTest.php
public function test_penyedia_terverifikasi_bisa_kirim_penawaran(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);

    $this->actingAs($c->provider)
        ->postJson("/api/v1/conversations/{$c->code}/offers", [
            'price' => 850000,
            'deliveryDays' => 4,
            'revisions' => 2,
            'includes' => ['5 klip 9:16', 'Subtitle'],
            'note' => 'Termasuk subtitle Indonesia.',
        ])
        ->assertCreated()
        ->assertJsonPath('data.price', 850000);

    $this->assertDatabaseHas('offers', ['conversation_id' => $c->id, 'status' => Offer::TERKIRIM]);
}

public function test_penyedia_belum_terverifikasi_ditolak(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'menunggu']);

    $this->actingAs($c->provider)
        ->postJson("/api/v1/conversations/{$c->code}/offers", [
            'price' => 100000, 'deliveryDays' => 2, 'revisions' => 1,
        ])
        ->assertForbidden();
}

public function test_customer_tidak_bisa_kirim_penawaran(): void
{
    $c = Conversation::factory()->create();
    $this->actingAs($c->customer)
        ->postJson("/api/v1/conversations/{$c->code}/offers", [
            'price' => 100000, 'deliveryDays' => 2, 'revisions' => 1,
        ])
        ->assertForbidden();
}

public function test_penawaran_baru_menggantikan_yang_lama(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);
    $lama = Offer::factory()->create(['conversation_id' => $c->id, 'status' => Offer::TERKIRIM]);

    $this->actingAs($c->provider)->postJson("/api/v1/conversations/{$c->code}/offers", [
        'price' => 700000, 'deliveryDays' => 3, 'revisions' => 2,
    ])->assertCreated();

    $this->assertSame(Offer::DIGANTIKAN, $lama->fresh()->status);
}

public function test_terima_penawaran_membentuk_order_dengan_snapshot(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);
    $offer = Offer::factory()->create([
        'conversation_id' => $c->id,
        'status' => Offer::TERKIRIM,
        'price' => 850000,
        'delivery_days' => 4,
        'revisions' => 2,
        'includes' => ['5 klip'],
        'expires_at' => now()->addDays(3),
    ]);

    $res = $this->actingAs($c->customer)
        ->postJson("/api/v1/offers/{$offer->code}/accept")
        ->assertCreated();

    $order = Order::firstWhere('code', $res->json('orderCode'));
    $this->assertSame(850000, (int) $order->price);
    $this->assertSame(Order::MENUNGGU_PEMBAYARAN, $order->status);
    $this->assertSame(2, $order->revision_limit);
    $this->assertSame(850000, (int) $order->snapshot['price']);
    $this->assertSame($c->id, $order->conversation_id);
    $this->assertDatabaseHas('order_events', ['order_id' => $order->id, 'to_status' => Order::MENUNGGU_PEMBAYARAN]);
}

public function test_terima_menutup_penawaran_lain_di_percakapan(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);
    $pilih = Offer::factory()->create(['conversation_id' => $c->id, 'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3)]);
    $lain = Offer::factory()->create(['conversation_id' => $c->id, 'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3)]);

    $this->actingAs($c->customer)->postJson("/api/v1/offers/{$pilih->code}/accept")->assertCreated();

    $this->assertSame(Offer::DITERIMA, $pilih->fresh()->status);
    $this->assertSame(Offer::DITUTUP, $lain->fresh()->status);
}

public function test_penawaran_kedaluwarsa_tidak_bisa_diterima(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);
    $offer = Offer::factory()->create([
        'conversation_id' => $c->id,
        'status' => Offer::TERKIRIM,
        'expires_at' => now()->subDay(),
    ]);

    $this->actingAs($c->customer)
        ->postJson("/api/v1/offers/{$offer->code}/accept")
        ->assertStatus(409);
}

public function test_verifikasi_dicek_ulang_saat_menerima(): void
{
    $c = Conversation::factory()->create();
    $offer = Offer::factory()->create(['conversation_id' => $c->id, 'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3)]);
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'menunggu']);

    $this->actingAs($c->customer)
        ->postJson("/api/v1/offers/{$offer->code}/accept")
        ->assertStatus(409);

    $this->assertSame(Offer::TERKIRIM, $offer->fresh()->status);
}

public function test_dua_penerimaan_serentak_hanya_membentuk_satu_order(): void
{
    $c = Conversation::factory()->create();
    ProviderProfile::where('user_id', $c->provider_id)->update(['status' => 'disetujui']);
    $offer = Offer::factory()->create(['conversation_id' => $c->id, 'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3)]);

    $this->actingAs($c->customer)->postJson("/api/v1/offers/{$offer->code}/accept")->assertCreated();
    $this->actingAs($c->customer)->postJson("/api/v1/offers/{$offer->code}/accept")->assertStatus(409);

    $this->assertSame(1, Order::count());
}

public function test_customer_lain_tidak_bisa_menerima(): void
{
    $offer = Offer::factory()->create(['status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3)]);
    $this->actingAs(User::factory()->create())
        ->postJson("/api/v1/offers/{$offer->code}/accept")
        ->assertForbidden();
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=PenawaranTulisTest`
Expected: FAIL — 404.

- [ ] **Step 3: Implementasi**

`KirimPenawaranRequest`: `price` integer min 10000, `deliveryDays` 1–90, `revisions` 0–10, `revisionDays` 0–7 default 1, `includes` array max 10, `note` max 500. `expires_at = now()->addDays(7)`.

`accept()` dalam `DB::transaction` + `lockForUpdate` pada baris penawaran: periksa `status === TERKIRIM` (409 "Penawaran ini sudah tidak berlaku."), `expires_at` belum lewat, verifikasi penyedia masih `disetujui` dan tidak ditangguhkan (409 dengan alasan), lalu buat `Order` dengan snapshot, `MesinOrder::pindah` dari `null` (order baru langsung `menunggu_pembayaran` — mesin menerima `$order->status` awal), tandai penawaran `diterima`, tutup sisanya.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=PenawaranTulisTest`
Expected: PASS (9 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(chat): penawaran mengikat dengan penerimaan atomik"
```

---

### Task 6: Linimasa percakapan — pesan dan penawaran dalam satu urutan

**Files:**
- Create: `app/Services/LinimasaPercakapan.php`
- Modify: `app/Http/Controllers/Api/V1/Chat/ChatController.php`, `app/Http/Resources/ConversationResource.php`
- Test: `tests/Feature/Api/LinimasaTest.php`

**Interfaces:**
- Produces: `LinimasaPercakapan::untuk(Conversation $c): array` — array item `{ jenis: 'pesan'|'penawaran', createdAt: string, id: int, data: array }`, urut naik, `id` sebagai pemutus seri.
- Produces: `GET /api/v1/conversations/{code}` → `data.linimasa` berisi array di atas.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/LinimasaTest.php
public function test_pesan_dan_penawaran_terurut_naik(): void
{
    $c = Conversation::factory()->create();
    Message::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinutes(10)]);
    $offer = Offer::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinutes(5)]);
    Message::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinute()]);

    $linimasa = app(LinimasaPercakapan::class)->untuk($c);

    $this->assertCount(3, $linimasa);
    $this->assertSame('pesan', $linimasa[0]['jenis']);
    $this->assertSame('penawaran', $linimasa[1]['jenis']);
    $this->assertSame('pesan', $linimasa[2]['jenis']);
}

public function test_waktu_sama_dipecah_oleh_id(): void
{
    $c = Conversation::factory()->create();
    $waktu = now();
    Message::factory()->create(['conversation_id' => $c->id, 'created_at' => $waktu]);
    $offer = Offer::factory()->create(['conversation_id' => $c->id, 'created_at' => $waktu]);

    $linimasa = app(LinimasaPercakapan::class)->untuk($c);

    $this->assertCount(2, $linimasa);
    $this->assertLessThan($linimasa[1]['id'], $linimasa[0]['id']);
}

public function test_endpoint_percakapan_memuat_linimasa(): void
{
    $c = Conversation::factory()->create();
    Message::factory()->count(2)->create(['conversation_id' => $c->id]);

    $this->actingAs($c->customer)
        ->getJson("/api/v1/conversations/{$c->code}")
        ->assertOk()
        ->assertJsonCount(2, 'data.linimasa');
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=LinimasaTest`
Expected: FAIL — class `LinimasaPercakapan` not found.

- [ ] **Step 3: Implementasi**

Kumpulkan `MessageResource` dan `OfferResource` sebagai array, gabung, urutkan dengan pembanding `createdAt` lalu `id`. Jangan memakai `sortBy` pada koleksi Eloquent karena tipe campuran.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=LinimasaTest`
Expected: PASS (3 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(chat): linimasa gabungan pesan dan penawaran"
```

---

### Task 7: Bukti bayar dan konfirmasi

**Files:**
- Create: `app/Http/Controllers/Api/V1/Order/OrderTulisController.php`, `app/Http/Requests/UnggahBuktiRequest.php`, `app/Services/PenyimpananLampiran.php`
- Modify: `routes/api.php`, `app/Policies/OrderPolicy.php`
- Test: `tests/Feature/Api/BuktiBayarTest.php`

**Interfaces:**
- Produces: `PenyimpananLampiran::simpan(UploadedFile $f, string $folder): string` — path relatif di disk privat; `PenyimpananLampiran::sajikan(string $path)` — `StreamedResponse` ber-otorisasi.
- Produces: `POST /api/v1/orders/{code}/payments` (multipart `proof`, `amount`, `senderName`, `senderBank`) → `{ amountPaid, sisaTagihan, status }`.
- Produces: `POST /api/v1/orders/{code}/confirm` → `OrderResource`.
- Produces: `POST /api/v1/orders/{code}/reject-payment` body `{ reason }` → `OrderResource`.
- Produces: `Order::sisaTagihan(): int` — `max(0, price - sum(payments.confirmed))`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/BuktiBayarTest.php
public function test_customer_unggah_bukti_memindahkan_status(): void
{
    Storage::fake('privat');
    $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN, 'price' => 850000]);

    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/payments", [
            'amount' => 850000,
            'senderName' => 'Rani Puspita',
            'senderBank' => 'BCA',
            'proof' => UploadedFile::fake()->image('bukti.jpg'),
        ])
        ->assertCreated()
        ->assertJsonPath('status', Order::MENUNGGU_KONFIRMASI);

    $this->assertDatabaseHas('payments', ['order_id' => $order->id, 'amount' => 850000]);
}

public function test_bukti_tanpa_berkas_ditolak(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);
    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/payments", ['amount' => 100000])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('proof');
}

public function test_penyedia_tidak_bisa_unggah_bukti(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);
    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/payments", [
            'amount' => 100000,
            'proof' => UploadedFile::fake()->image('b.jpg'),
        ])
        ->assertForbidden();
}

public function test_konfirmasi_kurang_bayar_tetap_menunggu(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI, 'price' => 850000]);
    Payment::factory()->create(['order_id' => $order->id, 'amount' => 500000, 'confirmed_at' => null]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/confirm")
        ->assertOk()
        ->assertJsonPath('data.status', Order::MENUNGGU_KONFIRMASI);

    $this->assertSame(350000, $order->fresh()->sisaTagihan());
}

public function test_konfirmasi_penuh_memindahkan_ke_dikerjakan(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI, 'price' => 850000]);
    Payment::factory()->create(['order_id' => $order->id, 'amount' => 850000, 'confirmed_at' => null]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/confirm")
        ->assertOk()
        ->assertJsonPath('data.status', Order::DIKERJAKAN);

    $this->assertNotNull($order->fresh()->deadline_at);
}

public function test_customer_tidak_bisa_konfirmasi(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI]);
    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/confirm")
        ->assertForbidden();
}

public function test_tolak_pembayaran_kembali_ke_menunggu_pembayaran(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI, 'price' => 100000]);
    Payment::factory()->create(['order_id' => $order->id, 'amount' => 100000]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/reject-payment", ['reason' => 'Dana belum masuk'])
        ->assertOk()
        ->assertJsonPath('data.status', Order::MENUNGGU_PEMBAYARAN);
}

public function test_lampiran_tidak_bisa_diakses_orang_luar(): void
{
    Storage::fake('privat');
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI]);
    $bayar = Payment::factory()->create(['order_id' => $order->id, 'proof_path' => 'bukti/x.jpg']);
    Storage::disk('privat')->put('bukti/x.jpg', 'isi');

    $this->actingAs(User::factory()->create())
        ->get("/api/v1/orders/{$order->code}/payments/{$bayar->id}/proof")
        ->assertForbidden();

    $this->actingAs($order->customer)
        ->get("/api/v1/orders/{$order->code}/payments/{$bayar->id}/proof")
        ->assertOk();
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=BuktiBayarTest`
Expected: FAIL — 404.

- [ ] **Step 3: Implementasi**

Disk `privat` ditambahkan di `config/filesystems.php` (root `storage/app/privat`, `serve: false`). `UnggahBuktiRequest`: `proof` required `image|mimes:jpg,jpeg,png,webp|max:5120`, `amount` integer min 1000, `senderName` max 80, `senderBank` max 60.

`confirm()` menghitung total `payments` yang `confirmed_at` diisi, lalu bila `>= price` pindah ke `dikerjakan` dan set `deadline_at = now()->addDays(snapshot.deliveryDays)`; bila kurang, tetap di `menunggu_konfirmasi` dan kembalikan `sisaTagihan`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=BuktiBayarTest`
Expected: PASS (8 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(order): bukti bayar, konfirmasi bertahap, dan lampiran privat"
```

---

### Task 8: Kirim hasil, setujui, minta revisi, dan batalkan

**Files:**
- Modify: `app/Http/Controllers/Api/V1/Order/OrderTulisController.php`, `app/Policies/OrderPolicy.php`, `app/Models/Order.php`
- Create: `app/Http/Requests/KirimHasilRequest.php`, `app/Http/Requests/MintaRevisiRequest.php`
- Test: `tests/Feature/Api/SiklusOrderTest.php`

**Interfaces:**
- Produces: `POST /api/v1/orders/{code}/deliveries` body `{ fileUrl, note? }` → `OrderResource`.
- Produces: `POST /api/v1/orders/{code}/approve` → `OrderResource`.
- Produces: `POST /api/v1/orders/{code}/request-revision` body `{ reason }` → `OrderResource`.
- Produces: `POST /api/v1/orders/{code}/cancel` body `{ reason? }` → `OrderResource`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/SiklusOrderTest.php
public function test_kirim_hasil_memindahkan_ke_menunggu_tinjauan(): void
{
    $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/deliveries", [
            'fileUrl' => 'https://drive.google.com/x',
            'note' => 'Versi pertama.',
        ])
        ->assertOk()
        ->assertJsonPath('data.status', Order::MENUNGGU_TINJAUAN);

    $this->assertDatabaseHas('deliveries', ['order_id' => $order->id, 'version' => 1]);
}

public function test_setujui_hasil_menyelesaikan_order(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);

    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/approve")
        ->assertOk()
        ->assertJsonPath('data.status', Order::SELESAI);

    $this->assertNotNull($order->fresh()->completed_at);
}

public function test_minta_revisi_menaikkan_pemakaian_dan_menggeser_tenggat(): void
{
    $order = Order::factory()->create([
        'status' => Order::MENUNGGU_TINJAUAN,
        'revision_limit' => 2,
        'revision_used' => 0,
        'deadline_at' => now()->addDays(2),
        'snapshot' => ['deliveryDays' => 4, 'revisionDays' => 1, 'price' => 100000],
    ]);
    $tenggatLama = $order->deadline_at->copy();

    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/request-revision", ['reason' => 'Subtitle meleset'])
        ->assertOk()
        ->assertJsonPath('data.status', Order::REVISI);

    $baru = $order->fresh();
    $this->assertSame(1, $baru->revision_used);
    $this->assertTrue($baru->deadline_at->gt($tenggatLama));
}

public function test_revisi_habis_tidak_bisa_minta_lagi(): void
{
    $order = Order::factory()->create([
        'status' => Order::MENUNGGU_TINJAUAN,
        'revision_limit' => 1,
        'revision_used' => 1,
    ]);

    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/request-revision", ['reason' => 'lagi'])
        ->assertForbidden();
}

public function test_penyedia_kirim_hasil_revisi_kembali_ke_tinjauan(): void
{
    $order = Order::factory()->create(['status' => Order::REVISI, 'revision_limit' => 2, 'revision_used' => 1]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/orders/{$order->code}/deliveries", ['fileUrl' => 'https://drive.google.com/v2'])
        ->assertOk()
        ->assertJsonPath('data.status', Order::MENUNGGU_TINJAUAN);

    $this->assertDatabaseHas('deliveries', ['order_id' => $order->id, 'version' => 2]);
}

public function test_customer_tidak_bisa_kirim_hasil(): void
{
    $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);
    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/deliveries", ['fileUrl' => 'https://x.test/a'])
        ->assertForbidden();
}

public function test_batal_hanya_sebelum_konfirmasi(): void
{
    $awal = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);
    $this->actingAs($awal->customer)->postJson("/api/v1/orders/{$awal->code}/cancel")->assertOk();

    $jalan = Order::factory()->create(['status' => Order::DIKERJAKAN]);
    $this->actingAs($jalan->customer)->postJson("/api/v1/orders/{$jalan->code}/cancel")->assertForbidden();
}

public function test_setelah_bukti_diunggah_customer_kehilangan_tombol_batal(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI]);
    $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/cancel")->assertOk();
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=SiklusOrderTest`
Expected: FAIL — 404.

- [ ] **Step 3: Implementasi**

`KirimHasilRequest`: `fileUrl` required url max 500, `note` max 500. `version` = jumlah delivery sebelumnya + 1. `MintaRevisiRequest`: `reason` required max 500.

`mintaRevisi()`: periksa `revision_used < revision_limit` lewat Policy, naikkan `revision_used` **di sini**, geser `deadline_at` dengan `snapshot.revisionDays` (default 1), lalu `MesinOrder::pindah(REVISI)`.

`batalkan()`: customer boleh pada `menunggu_pembayaran` **dan** `menunggu_konfirmasi` sesuai Policy yang sudah ada, tapi hanya bila belum ada `payments` dengan `proof_path` — bila ada, 409 "Bukti sudah diunggah. Batalkan lewat sengketa."

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=SiklusOrderTest`
Expected: PASS (8 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(order): penyerahan hasil, persetujuan, dan siklus revisi"
```

---

### Task 9: Ulasan

**Files:**
- Create: `app/Http/Controllers/Api/V1/Order/UlasanController.php`, `app/Http/Requests/UlasanRequest.php`
- Modify: `routes/api.php`, `app/Policies/OrderPolicy.php`, `app/Models/ProviderProfile.php`
- Test: `tests/Feature/Api/UlasanTest.php`

**Interfaces:**
- Produces: `POST /api/v1/orders/{code}/review` body `{ rating, body? }` → `ReviewResource` 201.
- Produces: `POST /api/v1/reviews/{id}/reply` body `{ body }` → `ReviewResource`.
- Produces: `ProviderProfile::hitungUlangRating(): void` — `rating_avg` dan `review_count` dari ulasan yang ada.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Api/UlasanTest.php
public function test_customer_beri_ulasan_setelah_selesai(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);

    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5, 'body' => 'Rapi dan cepat.'])
        ->assertCreated()
        ->assertJsonPath('data.rating', 5);

    $profil = ProviderProfile::where('user_id', $order->provider_id)->first();
    $this->assertSame(1, $profil->review_count);
    $this->assertEquals(5.0, (float) $profil->rating_avg);
}

public function test_belum_selesai_tidak_bisa_ulasan(): void
{
    $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);
    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
        ->assertForbidden();
}

public function test_rating_di_luar_1_sampai_5_ditolak(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);
    foreach ([0, 6] as $r) {
        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => $r])
            ->assertUnprocessable();
    }
}

public function test_satu_order_satu_ulasan(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);
    $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 4])->assertCreated();
    $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])->assertStatus(409);
}

public function test_penyedia_balas_sekali(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);
    $ulasan = Review::factory()->create(['order_id' => $order->id, 'provider_id' => $order->provider_id]);

    $this->actingAs($order->provider)
        ->postJson("/api/v1/reviews/{$ulasan->id}/reply", ['body' => 'Terima kasih.'])
        ->assertOk();

    $this->actingAs($order->provider)
        ->postJson("/api/v1/reviews/{$ulasan->id}/reply", ['body' => 'Sekali lagi.'])
        ->assertStatus(409);
}

public function test_ulasan_tidak_bisa_diubah_setelah_7_hari(): void
{
    $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()->subDays(10)]);
    $this->actingAs($order->customer)
        ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
        ->assertStatus(409);
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=UlasanTest`
Expected: FAIL — 404.

- [ ] **Step 3: Implementasi**

`UlasanRequest`: `rating` required integer between 1 and 5, `body` max 1000. Periksa `completed_at` dalam 7 hari; `Review::where('order_id')->exists()` → 409. Setelah simpan, panggil `hitungUlangRating()` pada profil penyedia dalam transaksi yang sama.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=UlasanTest`
Expected: PASS (6 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(order): ulasan, balasan penyedia, dan hitung ulang rating"
```

---

### Task 10: Tiga command terjadwal

**Files:**
- Create: `app/Console/Commands/KedaluwarsaPenawaran.php`, `app/Console/Commands/SelesaikanOrderTerlantar.php`, `app/Console/Commands/ArsipkanPercakapan.php`
- Modify: `routes/console.php`
- Test: `tests/Feature/Command/CommandTerjadwalTest.php`

**Interfaces:**
- Produces: `penawaran:kedaluwarsa`, `order:selesaikan-terlantar`, `percakapan:arsipkan` — ketiganya mengembalikan jumlah baris yang disentuh lewat `$this->info()`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Command/CommandTerjadwalTest.php
public function test_penawaran_lewat_7_hari_jadi_kedaluwarsa(): void
{
    $lewat = Offer::factory()->create(['status' => Offer::TERKIRIM, 'expires_at' => now()->subDay()]);
    $hidup = Offer::factory()->create(['status' => Offer::TERKIRIM, 'expires_at' => now()->addDay()]);

    $this->artisan('penawaran:kedaluwarsa')->assertExitCode(0);

    $this->assertSame(Offer::KEDALUWARSA, $lewat->fresh()->status);
    $this->assertSame(Offer::TERKIRIM, $hidup->fresh()->status);
}

public function test_order_terlantar_14_hari_selesai_otomatis(): void
{
    $lama = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN, 'updated_at' => now()->subDays(15)]);
    $baru = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN, 'updated_at' => now()->subDays(2)]);

    $this->artisan('order:selesaikan-terlantar')->assertExitCode(0);

    $this->assertSame(Order::SELESAI, $lama->fresh()->status);
    $this->assertDatabaseHas('order_events', ['order_id' => $lama->id, 'note' => 'selesai otomatis']);
    $this->assertSame(Order::MENUNGGU_TINJAUAN, $baru->fresh()->status);
}

public function test_percakapan_tanpa_pesan_60_hari_diarsipkan(): void
{
    $lama = Conversation::factory()->create(['last_message_at' => now()->subDays(61)]);
    $hidup = Conversation::factory()->create(['last_message_at' => now()->subDays(2)]);

    $this->artisan('percakapan:arsipkan')->assertExitCode(0);

    $this->assertSame(Conversation::DITUTUP, $lama->fresh()->status);
    $this->assertSame(Conversation::AKTIF, $hidup->fresh()->status);
}

public function test_percakapan_dengan_order_aktif_tidak_diarsipkan(): void
{
    $c = Conversation::factory()->create(['last_message_at' => now()->subDays(61)]);
    Order::factory()->create(['conversation_id' => $c->id, 'status' => Order::DIKERJAKAN]);

    $this->artisan('percakapan:arsipkan')->assertExitCode(0);

    $this->assertSame(Conversation::AKTIF, $c->fresh()->status);
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=CommandTerjadwalTest`
Expected: FAIL — command tidak terdaftar.

- [ ] **Step 3: Implementasi**

Ketiganya memakai `MesinOrder` untuk order (agar event tercatat dengan `actor_id` null dan catatan sistem). `ArsipkanPercakapan` mengecualikan percakapan yang punya order di `Order::AKTIF`. Jadwal di `routes/console.php`: ketiganya `daily()`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `php artisan test --filter=CommandTerjadwalTest`
Expected: PASS (4 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat: tiga command harian untuk kedaluwarsa, terlantar, dan arsip"
```

---

### Task 11: Tipe dan hook frontend

**Files:**
- Create: `frontend/src/types/percakapan.ts`, `frontend/src/lib/usePercakapan.ts`, `frontend/src/lib/useOrderTulis.ts`
- Modify: `frontend/src/types/index.ts`
- Test: `frontend/src/lib/__tests__/usePercakapan.test.tsx`

**Interfaces:**
- Consumes: `api`, `ApiError` dari `@/lib/api`.
- Produces: `Pesan`, `Penawaran`, `LinimasaItem`, `BriefPayload`; hook `usePercakapanSatu(code)` dengan `refetchInterval: 5000`, `useKirimPesan()`, `useKirimPenawaran()`, `useTerimaPenawaran()`, `useTolakPenawaran()`, `useMulaiPercakapan()`.
- Produces: `useUnggahBukti()`, `useKonfirmasiBayar()`, `useKirimHasil()`, `useSetujuiHasil()`, `useMintaRevisi()`, `useBatalkanOrder()`, `useBeriUlasan()`.

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
// frontend/src/lib/__tests__/usePercakapan.test.tsx
it('polling berhenti saat tab tidak aktif', async () => {
  const { result } = renderHook(() => usePercakapanSatu('C1'), { wrapper })
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  const opsi = result.current.observers?.[0]?.options
  expect(typeof opsi?.refetchInterval).toBe('function')
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/lib/__tests__/usePercakapan.test.tsx`
Expected: FAIL — modul tidak ada.

- [ ] **Step 3: Implementasi**

`refetchInterval` berupa fungsi: `(query) => (document.visibilityState === 'visible' ? 5000 : false)`. Mutasi menginvalidasi `['percakapan', code]` dan `['order']` setelah sukses. Kirim pesan memakai pembaruan optimistis lewat `onMutate`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run src/lib/__tests__/usePercakapan.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(frontend): tipe dan hook percakapan dengan polling sadar-tab"
```

---

### Task 12: Komponen percakapan

**Files:**
- Create: `frontend/src/features/percakapan/{GelembungPesan,KartuPenawaran,KotakTulis,KartuBrief,PemilihBrief,BannerBukti}.tsx`
- Test: `frontend/src/features/percakapan/__tests__/`

**Interfaces:**
- Consumes: tipe dari Task 11.
- Produces: `<KartuPenawaran penawaran onTerima onTolak bisaTerima />`, `<KotakTulis onKirim sedangKirim batas={2000} />`, `<PemilihBrief onKirim />`.

- [ ] **Step 1: Tulis tes yang gagal**

Enam tes: gelembung pesan sendiri rata kanan dan pihak lain rata kiri; `KartuPenawaran` menampilkan harga terformat dan dua tombol; tombol terima nonaktif saat `bisaTerima` false dengan alasan terbaca; `KotakTulis` menghitung sisa karakter dan menonaktifkan tombol saat kosong; `PemilihBrief` menolak kirim tanpa platform; `BannerBukti` menyebut percakapan tersimpan sebagai bukti.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/features/percakapan`
Expected: FAIL — modul tidak ada.

- [ ] **Step 3: Implementasi**

Gelembung chat **tidak** memakai `backdrop-blur` (kaca hanya untuk permukaan besar) — memakai `bg-kaca` datar dengan garis tipis. Pesan `sistem` tampil di tengah, mono, kecil. `KartuPenawaran` memakai aksen purple (penawaran/uang).

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run src/features/percakapan`
Expected: PASS (6 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(frontend): komponen percakapan, penawaran, dan brief"
```

---

### Task 13: Halaman percakapan dua sisi

**Files:**
- Create: `frontend/src/pages/percakapan/PercakapanIndexPage.tsx`, `frontend/src/pages/percakapan/PercakapanPage.tsx`
- Modify: `frontend/src/router.tsx`, `frontend/src/components/layout/Sidebar.tsx`, `frontend/src/pages/public/LayananDetailPage.tsx`
- Test: `frontend/src/pages/percakapan/__tests__/PercakapanPage.test.tsx`

**Interfaces:**
- Consumes: komponen Task 12, hook Task 11.
- Produces: rute `/pesan` dan `/pesan/:code`; tombol "Mulai percakapan" di halaman layanan tersambung ke `useMulaiPercakapan()`.

- [ ] **Step 1: Tulis tes yang gagal**

Empat tes: halaman memuat linimasa terurut; kotak tulis mengirim dan mengosongkan; penawaran tampil sebagai kartu di antara pesan; editor belum terverifikasi melihat tombol kirim penawaran nonaktif dengan alasan.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/pages/percakapan`
Expected: FAIL — modul tidak ada.

- [ ] **Step 3: Implementasi**

Satu komponen dipakai dua sisi; `sisi` ditentukan dari `pengguna.id === percakapan.customer.id`. Tinggi thread `calc(100dvh - 12rem)` dengan `overflow-y-auto`; kotak tulis menempel di bawah (`sticky bottom-0`). Banner bukti di atas thread, satu baris, `text-teks-samar`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run src/pages/percakapan`
Expected: PASS (4 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(frontend): halaman percakapan dengan polling dan tombol penawaran"
```

---

### Task 14: Halaman order dengan aksi nyata

**Files:**
- Create: `frontend/src/features/order/{PanelPembayaran,PanelPenyerahan,PanelRevisi,KotakUlasan}.tsx`
- Modify: `frontend/src/pages/customer/CustomerOrderPage.tsx`, `frontend/src/router.tsx`
- Test: `frontend/src/features/order/__tests__/`

**Interfaces:**
- Consumes: `useOrderTulis` dari Task 11.
- Produces: `PanelPembayaran` menampilkan rekening penyedia, nominal, unggah bukti, dan sisa tagihan bila kurang.

- [ ] **Step 1: Tulis tes yang gagal**

Enam tes: panel pembayaran menampilkan sisa tagihan saat kurang bayar; unggah bukti menolak berkas >5 MB sebelum jaringan; tombol setujui hanya muncul pada `menunggu_tinjauan`; tombol minta revisi hilang saat revisi habis; kotak ulasan menolak rating 0; panel penyerahan menolak URL bukan-URL.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/features/order`
Expected: FAIL — modul tidak ada.

- [ ] **Step 3: Implementasi**

Tombol aksi dipilih dari `order.status` **dan** `order.sisi`. Rekening penyedia ditampilkan dari `snapshot.bankAccount` bila ada; bila tidak, panel menyebut "Editor belum mengisi rekening" dan tombol unggah tetap aktif (customer bisa transfer di luar dan mengunggah bukti).

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run src/features/order`
Expected: PASS (6 tes).

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(frontend): panel pembayaran, penyerahan, revisi, dan ulasan"
```

---

### Task 15: Seeder transaksi dan verifikasi menyeluruh

**Files:**
- Modify: `database/seeders/DatabaseSeeder.php`
- Test: `tests/Feature/Database/SeederTransaksiTest.php`

**Interfaces:**
- Consumes: semua di atas.

- [ ] **Step 1: Tulis tes yang gagal**

```php
// tests/Feature/Database/SeederTransaksiTest.php
public function test_seeder_idempoten(): void
{
    $this->seed();
    $this->seed();

    $this->assertSame(10, User::count());
    $this->assertSame(8, Order::count());
    $this->assertSame(5, Conversation::count());
    $this->assertSame(2, Dispute::count());
}

public function test_setiap_order_punya_event(): void
{
    $this->seed();
    foreach (Order::all() as $order) {
        $this->assertGreaterThan(0, $order->events()->count(), "order {$order->code} tanpa event");
    }
}

public function test_order_selesai_punya_ulasan(): void
{
    $this->seed();
    foreach (Order::where('status', Order::SELESAI)->get() as $order) {
        $this->assertNotNull($order->review, "order {$order->code} selesai tanpa ulasan");
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=SeederTransaksiTest`
Expected: FAIL — order tanpa event.

- [ ] **Step 3: Implementasi**

Tambahkan event untuk setiap order sesuai status akhirnya (rantai transisi yang konsisten), ulasan untuk order `selesai`, pembayaran untuk order yang sudah lewat `menunggu_pembayaran`, dan delivery untuk order `menunggu_tinjauan`.

- [ ] **Step 4: Jalankan seluruh suite dan verifikasi browser**

Run: `php artisan migrate:fresh --seed && php artisan test`
Expected: seluruh tes backend PASS.

Run: `npx vitest run && npx tsc -b && npx vite build`
Expected: seluruh tes frontend PASS, `tsc` bersih, build sukses.

Verifikasi browser di `http://localhost:8000`: buka `/pesan` sebagai `rani@contoh.id`, kirim pesan, terima penawaran, unggah bukti, konfirmasi sebagai `budi@contoh.id`, kirim hasil, setujui, beri ulasan. Nol luapan di 320 dan 375 px. Mode gelap diperiksa.

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(seeder): rantai transaksi lengkap dan verifikasi gelombang 4"
```

---

## Yang sengaja belum masuk gelombang ini

- **Lampiran di chat** — kolom dan rute disiapkan Task 1 dan Task 7, tapi UI unggah lampiran pesan ditunda. Spec mengasumsikan ya; satu lampiran per pesan. Ditunda karena tidak ada satu pun alur gelombang ini yang membutuhkannya untuk bekerja, dan menambah satu permukaan unggah berarti satu permukaan penyalahgunaan tambahan sebelum verifikasi ada.
- **Eskalasi ke admin** (bukti tak dikonfirmasi 3×24 jam) — butuh antrean admin yang baru dibangun di Gelombang 5. Kolom `payment_due_at` sudah disiapkan Task 1.
- **Sengketa** — Gelombang 5. Tombol "Buka sengketa" tetap nonaktif berlabel gelombang.
- **Unggahan video 100 MB** — Gelombang 6.
