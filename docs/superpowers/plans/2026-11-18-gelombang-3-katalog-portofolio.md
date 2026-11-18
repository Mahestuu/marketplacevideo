# Gelombang 3 — Katalog dan Portofolio: Rencana Kerja

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membuat beranda berhenti berbohong — enam halaman katalog yang sudah ditautkan tapi belum ada, dengan portofolio editor sebagai pusatnya.

**Architecture:** Tujuh perubahan skema aditif, satu layanan penyimpanan foto, empat controller baru (`KatalogPublik`, `ProfilPenyedia`, `PortofolioPenyedia`, `LayananPenyedia`), dua belas Resource, dan enam halaman React. Katalog menyaring lewat dua sumbu: kategori (induk → anak) dan format (tab short/long). Editor muncul bila punya layanan **atau** karya di subkategori itu — tanpa tabel penghubung.

**Tech Stack:** Laravel 12.72 · PHP 8.3.20 · MySQL 8.0.30 · Sanctum 4.4 · React 19.3 · Vite 8.3 · TypeScript 7.0 · Tailwind 4.3 · TanStack Query 5.107 · Vitest 5.1

**Spec:** `docs/superpowers/specs/2026-11-18-marketplace-editor-portofolio-design.md`

## Global Constraints

- Antarmuka **Indonesia**; nama variabel/tipe **Inggris**. Semua balasan diawali `[L]`.
- Nilai heksadesimal **hanya** di `frontend/src/styles/theme.css`. Pengecualian tunggal: `GoogleButton`.
- `@custom-variant dark (&:where(.dark, .dark *))` wajib ada di `global.css` — tanpa itu `dark:` Tailwind 4 mengikuti `prefers-color-scheme`, bukan sakelar.
- Setiap layar layak di **375 px** tanpa gulir horizontal. Tanpa `any` di TypeScript. `strict: true`.
- Glass hanya pada permukaan besar — bukan tiap baris tabel atau gelembung chat.
- Tombol yang belum tersambung **wajib** `disabled` dan menyebut gelombangnya.
- `prefers-reduced-motion` mematikan semua denyut/angkat.
- Galat API selalu JSON. 404 tidak boleh membocorkan nama kelas model.
- Batas foto: **2 MB**, tipe `jpg|jpeg|png|webp`, dipotong **16:9**.
- Penyimpanan: disk `public`, `storage/app/public/sampul/{provider_id}/`, nama berkas di-hash.
- Format yang diterima: layanan `short|long|keduanya`; karya `short|long`.
- `username` **tidak pernah berubah**; 14 kata terlarang di §12 spec.
- Angka kosong tampil `—`, bukan `0`. Muat tampil `·`.
- Format uang: `Rp150.000` (titik pemisah ribuan, tanpa desimal).

## Review Focus

Lima kelas masukan yang tidak diuji tes mana pun secara alami, dan paling mungkin menggigit orang yang memakai perangkat lunak ini:

1. **Editor tanpa foto.** Kartu harus tetap utuh dengan sampul abu-abu, bukan gambar rusak atau kartu kosong.
2. **Kategori tanpa editor.** Halaman harus bilang "belum ada editor di sini" dengan ajakan, bukan daftar kosong.
3. **Editor baru tanpa rating.** Tidak boleh tampil `★ 0.0` — itu terbaca sebagai penilaian buruk.
4. **Foto 3:4 dari ponsel.** Harus dipotong ke 16:9, bukan diregangkan atau dipotong asal.
5. **Username yang mirip kata terlarang** (`Dashboard`, `DASHBOARD`, `dashboard1`). Perbandingan harus case-insensitive dan menolak yang persis sama setelah normalisasi.

---

## Struktur Berkas

**Backend — dibuat:**
```
database/migrations/2026_11_18_000100_tambah_kolom_katalog.php
database/migrations/2026_11_18_000200_isi_username_penyedia.php
app/Services/PenyimpananFoto.php
app/Http/Controllers/Api/V1/Katalog/KatalogPublikController.php
app/Http/Controllers/Api/V1/Katalog/ProfilPenyediaController.php
app/Http/Controllers/Api/V1/Provider/PortofolioPenyediaController.php
app/Http/Controllers/Api/V1/Provider/LayananPenyediaController.php
app/Http/Controllers/Api/V1/Provider/BukaJasaController.php
app/Http/Resources/EditorKartuResource.php
app/Http/Resources/ProfilPenyediaResource.php
app/Http/Resources/KaryaResource.php
app/Http/Resources/LayananSayaResource.php
app/Http/Requests/SimpanKaryaRequest.php
app/Http/Requests/SimpanLayananRequest.php
app/Http/Requests/BukaJasaRequest.php
app/Http/Requests/UnggahFotoRequest.php
app/Support/Username.php
```

**Backend — diubah:**
```
app/Models/ProviderProfile.php      + username, cover_path, scopeTampil, relasi
app/Models/Service.php              + format, scopeFormat
app/Models/PortfolioItem.php        + format, duration_seconds, video_path, video_source
app/Models/Category.php             + scopeInduk
app/Http/Resources/PortfolioResource.php   perbaiki thumbnail_url → cover_path
app/Http/Resources/ProviderCardResource.php + username, coverUrl, format, hargaMulai
app/Policies/ServicePolicy.php      buatLayanan longgar untuk belum_diajukan
app/Providers/AppServiceProvider.php + Gate bukaJasa
routes/api.php                      + 14 rute
database/seeders/DatabaseSeeder.php + username, format, durasi
```

**Frontend — dibuat:**
```
src/pages/public/KategoriIndexPage.tsx
src/pages/public/KategoriIndukPage.tsx
src/pages/public/KategoriAnakPage.tsx
src/pages/public/LayananDetailPage.tsx
src/pages/public/ProfilEditorPage.tsx
src/pages/provider/ProviderPortfolioPage.tsx
src/pages/provider/BukaJasaPage.tsx
src/features/katalog/KartuEditor.tsx
src/features/katalog/TabFormat.tsx
src/features/katalog/DindingKarya.tsx
src/features/katalog/SaringKatalog.tsx
src/features/provider/FormKarya.tsx
src/features/provider/UnggahFoto.tsx
src/types/katalog.ts
src/lib/useKatalog.ts
src/lib/usePenyedia.ts
```

**Frontend — diubah:**
```
src/router.tsx                 + 7 rute, ganti placeholder /kategori
src/lib/data.ts                hook lama tetap; hook baru di berkas sendiri
src/types/service.ts           ProviderCard + username/coverUrl/hargaMulai
src/features/landing/CategoryStrip.tsx   tautan ke /kategori/{slug} yang nyata
src/features/provider/ProviderServicesPage.tsx   tombol aktif
src/components/layout/Sidebar.tsx        + menu Portofolio
```

---

## Task 1: Skema dan model

**Files:**
- Create: `database/migrations/2026_11_18_000100_tambah_kolom_katalog.php`
- Create: `database/migrations/2026_11_18_000200_isi_username_penyedia.php`
- Modify: `app/Models/ProviderProfile.php`, `app/Models/Service.php`, `app/Models/PortfolioItem.php`, `app/Models/Category.php`
- Test: `tests/Feature/Model/SkemaKatalogTest.php`

**Interfaces:**
- Produces: `ProviderProfile::STATUS_BELUM_DIAJUKAN = 'belum_diajukan'`; `ProviderProfile::scopeTampil(Builder)` — punya ≥1 layanan aktif atau ≥1 karya; `Service::FORMAT_SHORT/LONG/KEDUANYA`; `Service::scopeFormat(Builder, ?string)`; `PortfolioItem::FORMAT_SHORT/LONG`; `Category::scopeInduk(Builder)`; kolom `username`, `cover_path`, `format`, `duration_seconds`, `video_path`, `video_source`.

- [ ] **Step 1: Tulis tes skema yang gagal**

```php
<?php
// tests/Feature/Model/SkemaKatalogTest.php
namespace Tests\Feature\Model;

use App\Models\Category;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SkemaKatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_provider_profile_punya_username_dan_cover(): void
    {
        $p = ProviderProfile::factory()->create(['username' => 'budi-edit']);
        $this->assertSame('budi-edit', $p->fresh()->username);
        $this->assertNull($p->fresh()->cover_path);
    }

    public function test_username_unik(): void
    {
        ProviderProfile::factory()->create(['username' => 'sama']);
        $this->expectException(\Illuminate\Database\QueryException::class);
        ProviderProfile::factory()->create(['username' => 'sama']);
    }

    public function test_service_punya_format_dan_scope(): void
    {
        $this->assertSame('keduanya', (new Service)->format ?? 'keduanya');
        Service::factory()->create(['format' => 'short']);
        Service::factory()->create(['format' => 'long']);
        $this->assertSame(1, Service::format('short')->count());
        $this->assertSame(2, Service::format(null)->count());
    }

    public function test_portfolio_punya_format_durasi_dan_sumber(): void
    {
        $k = PortfolioItem::factory()->create([
            'format' => 'short', 'duration_seconds' => 45, 'video_source' => 'tautan',
        ]);
        $k->refresh();
        $this->assertSame('short', $k->format);
        $this->assertSame(45, $k->duration_seconds);
        $this->assertSame('tautan', $k->video_source);
    }

    public function test_status_belum_diajukan_ada(): void
    {
        $this->assertSame('belum_diajukan', ProviderProfile::STATUS_BELUM_DIAJUKAN);
    }

    public function test_scope_tampil_hanya_yang_punya_layanan_atau_karya(): void
    {
        $kosong = ProviderProfile::factory()->create();
        $punyaKarya = ProviderProfile::factory()->create();
        PortfolioItem::factory()->create(['provider_id' => $punyaKarya->user_id]);

        $id = ProviderProfile::tampil()->pluck('id')->all();
        $this->assertNotContains($kosong->id, $id);
        $this->assertContains($punyaKarya->id, $id);
    }

    public function test_scope_induk_hanya_parent_null(): void
    {
        Category::factory()->create(['parent_id' => null]);
        $anak = Category::factory()->create();
        $this->assertSame(1, Category::induk()->count());
        $this->assertNotContains($anak->id, Category::induk()->pluck('id')->all());
    }
}
```

- [ ] **Step 2: Jalankan tes, pastikan gagal**

Run: `php artisan test --filter=SkemaKatalogTest`
Expected: FAIL — `Unknown column 'username'` / `Call to undefined method ... scopeTampil()`

- [ ] **Step 3: Tulis migrasi kolom**

`database/migrations/2026_11_18_000100_tambah_kolom_katalog.php`:

```php
public function up(): void
{
    Schema::table('provider_profiles', function (Blueprint $t) {
        $t->string('username', 40)->nullable()->unique()->after('user_id');
        $t->string('cover_path', 255)->nullable()->after('bio');
    });

    Schema::table('services', function (Blueprint $t) {
        $t->string('format', 10)->default('keduanya')->after('category_id')->index();
    });

    Schema::table('portfolio_items', function (Blueprint $t) {
        $t->string('format', 10)->default('short')->after('category_id')->index();
        $t->unsignedSmallInteger('duration_seconds')->nullable()->after('format');
        $t->string('video_path', 255)->nullable()->after('video_url');
        $t->string('video_source', 10)->default('tautan')->after('video_path');
        $t->string('video_url', 500)->nullable()->change();
    });
}

public function down(): void
{
    Schema::table('portfolio_items', function (Blueprint $t) {
        $t->dropColumn(['format', 'duration_seconds', 'video_path', 'video_source']);
    });
    Schema::table('services', fn (Blueprint $t) => $t->dropColumn('format'));
    Schema::table('provider_profiles', fn (Blueprint $t) => $t->dropColumn(['username', 'cover_path']));
}
```

- [ ] **Step 4: Tulis migrasi pengisian username**

`2026_11_18_000200_isi_username_penyedia.php` — isi `username` yang masih null dari `display_name`, memakai `App\Support\Username::dari()`, dengan akhiran angka saat bentrok. Di `down()` tidak melakukan apa pun (username permanen).

- [ ] **Step 5: Perbarui empat model**

`ProviderProfile`: tambah `username`, `cover_path` ke `$fillable`; konstanta `STATUS_BELUM_DIAJUKAN = 'belum_diajukan'`; relasi `portfolio(): HasMany` ke `PortfolioItem` lewat `user_id`; `services(): HasMany` ke `Service` lewat `user_id`; scope:

```php
/** Editor tampil di katalog hanya bila sudah punya bukti: layanan atau karya. */
public function scopeTampil(Builder $q): Builder
{
    return $q->where(fn ($w) => $w
        ->whereHas('services', fn ($s) => $s->where('status', Service::STATUS_AKTIF))
        ->orWhereHas('portfolio'));
}
```

`Service`: konstanta `FORMAT_SHORT='short'`, `FORMAT_LONG='long'`, `FORMAT_KEDUANYA='keduanya'`; `format` masuk `$fillable`; `scopeFormat(Builder $q, ?string $f)` — bila `$f` null atau kosong, tidak menyaring; bila `short`, cocokkan `whereIn('format', ['short','keduanya'])`.

`PortfolioItem`: `format`, `duration_seconds`, `video_path`, `video_source` masuk `$fillable`; `$fillable` yang lama `video_url` tetap; konstanta `FORMAT_SHORT/LONG`; cast `duration_seconds` → `integer`.

`Category`: `scopeInduk(Builder $q)` → `whereNull('parent_id')`.

- [ ] **Step 6: Perbarui factory**

`ProviderProfileFactory` — tambah `'username' => fake()->unique()->slug(3)` ke `definition()`, dan state `belumDiajukan()`.

`ServiceFactory` — tambah `'format' => 'keduanya'` ke `definition()`.

`PortfolioItemFactory` **belum ada** dan wajib dibuat:

```php
<?php
// database/factories/PortfolioItemFactory.php
namespace Database\Factories;

use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<PortfolioItem> */
class PortfolioItemFactory extends Factory
{
    protected $model = PortfolioItem::class;

    public function definition(): array
    {
        return [
            'provider_id' => User::factory(),
            'title' => fake()->sentence(3),
            'video_url' => 'https://youtu.be/'.fake()->regexify('[A-Za-z0-9]{11}'),
            'cover_path' => null,
            'category_id' => null,
            'description' => null,
            'format' => 'short',
            'duration_seconds' => fake()->numberBetween(15, 600),
            'video_source' => 'tautan',
            'sort' => fake()->numberBetween(1, 20),
        ];
    }
}
```

- [ ] **Step 7: Jalankan migrasi dan tes**

Run: `php artisan migrate --force && php artisan test --filter=SkemaKatalogTest`
Expected: PASS, 7 tes

- [ ] **Step 8: Commit**

```bash
git add database/migrations database/factories app/Models tests/Feature/Model/SkemaKatalogTest.php
git commit -m "feat(skema): kolom format, username, cover, dan jalur unggahan karya"
```

---

## Task 2: Generator username

**Files:**
- Create: `app/Support/Username.php`
- Test: `tests/Unit/UsernameTest.php`

**Interfaces:**
- Produces: `Username::dari(string $nama, ?int $kecualiId = null): string` — slug aman, maksimal 40 karakter, tidak pernah kata terlarang; `Username::TERLARANG: array`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Unit/UsernameTest.php
namespace Tests\Unit;

use App\Support\Username;
use PHPUnit\Framework\TestCase;

class UsernameTest extends TestCase
{
    public function test_menurunkan_dari_nama(): void
    {
        $this->assertSame('budi-santoso', Username::dari('Budi Santoso'));
    }

    public function test_membuang_karakter_aneh(): void
    {
        $this->assertSame('budi-s-edit', Username::dari('  Budi’s  Edit!! '));
    }

    public function test_menolak_kata_terlarang_dengan_akhiran(): void
    {
        $this->assertNotSame('dashboard', Username::dari('Dashboard'));
        $this->assertStringStartsWith('dashboard', Username::dari('Dashboard'));
    }

    public function test_kata_terlarang_case_insensitive(): void
    {
        foreach (['Dashboard', 'DASHBOARD', 'dashboard'] as $n) {
            $this->assertNotContains(Username::dari($n), Username::TERLARANG);
        }
    }

    public function test_memotong_40_karakter(): void
    {
        $this->assertLessThanOrEqual(40, strlen(Username::dari(str_repeat('a', 80))));
    }

    public function test_nama_kosong_jadi_editor(): void
    {
        $this->assertSame('editor', Username::dari('!!!'));
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=UsernameTest`
Expected: FAIL — `Class "App\Support\Username" not found`

- [ ] **Step 3: Implementasi**

`app/Support/Username.php` — `Str::slug()`, buang kosong → `'editor'`, potong 40, dan bila hasilnya ada di `TERLARANG` (perbandingan `in_array(strtolower(...), self::TERLARANG, true)`) tambahkan akhiran `-1`, `-2`, … sampai tidak bentrok. `TERLARANG` berisi 14 kata dari spec §12.

- [ ] **Step 4: Jalankan tes**

Run: `php artisan test --filter=UsernameTest`
Expected: PASS, 6 tes

- [ ] **Step 5: Commit**

```bash
git add app/Support/Username.php tests/Unit/UsernameTest.php
git commit -m "feat: generator username aman dengan daftar kata terlarang"
```

---

## Task 3: Penyimpanan foto

**Files:**
- Create: `app/Services/PenyimpananFoto.php`
- Create: `app/Http/Requests/UnggahFotoRequest.php`
- Test: `tests/Feature/Service/PenyimpananFotoTest.php`

**Interfaces:**
- Produces: `PenyimpananFoto::simpan(UploadedFile $berkas, int $providerId, ?string $lama = null): string` → path relatif `sampul/{id}/{hash}.jpg`; `PenyimpananFoto::hapus(?string $path): void`; `UnggahFotoRequest` dengan `rules(): array` (max 2048, mimes jpg/jpeg/png/webp).

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Service/PenyimpananFotoTest.php
namespace Tests\Feature\Service;

use App\Services\PenyimpananFoto;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PenyimpananFotoTest extends TestCase
{
    public function test_menyimpan_dan_memotong_16_9(): void
    {
        Storage::fake('public');
        $berkas = UploadedFile::fake()->image('foto.jpg', 900, 1200);

        $path = (new PenyimpananFoto)->simpan($berkas, 7);

        Storage::disk('public')->assertExists($path);
        $this->assertStringStartsWith('sampul/7/', $path);
        [$w, $h] = getimagesizefromstring(Storage::disk('public')->get($path));
        $this->assertEqualsWithDelta(16 / 9, $w / $h, 0.02);
    }

    public function test_nama_berkas_di_hash_bukan_nama_asli(): void
    {
        Storage::fake('public');
        $berkas = UploadedFile::fake()->image('rahasia-pribadi.jpg', 320, 180);
        $path = (new PenyimpananFoto)->simpan($berkas, 1);
        $this->assertStringNotContainsString('rahasia', $path);
    }

    public function test_menghapus_berkas_lama_saat_diganti(): void
    {
        Storage::fake('public');
        $s = new PenyimpananFoto;
        $lama = $s->simpan(UploadedFile::fake()->image('a.jpg', 320, 180), 3);
        $baru = $s->simpan(UploadedFile::fake()->image('b.jpg', 320, 180), 3, $lama);

        Storage::disk('public')->assertMissing($lama);
        Storage::disk('public')->assertExists($baru);
    }

    public function test_foto_kecil_tidak_diperbesar(): void
    {
        Storage::fake('public');
        $path = (new PenyimpananFoto)->simpan(UploadedFile::fake()->image('k.jpg', 160, 90), 2);
        [$w] = getimagesizefromstring(Storage::disk('public')->get($path));
        $this->assertSame(160, $w);
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=PenyimpananFotoTest`
Expected: FAIL — class tidak ditemukan

- [ ] **Step 3: Implementasi dengan GD**

`app/Services/PenyimpananFoto.php` — GD sudah aktif (diverifikasi). Alur: baca gambar (`imagecreatefromstring`), hitung tinggi target dari lebar asli (`round($w * 9 / 16)`), **jangan pernah memperbesar** (bila tinggi asli < tinggi target, pakai tinggi asli), potong dari tengah vertikal, tulis JPEG kualitas 82 ke `storage/app/public/sampul/{providerId}/{sha1}.jpg` lewat `Storage::disk('public')->put()`. Nama berkas: `sha1(random_bytes(16))`.

- [ ] **Step 4: Tulis `UnggahFotoRequest`**

`authorize()` → `true` (izin dicek di controller lewat Policy). `rules()` → `['foto' => ['required','image','mimes:jpg,jpeg,png,webp','max:2048']]`. Pesan Indonesia: `foto.max` → "Ukuran foto maksimal 2 MB."

- [ ] **Step 5: Jalankan tes**

Run: `php artisan test --filter=PenyimpananFotoTest`
Expected: PASS, 4 tes

- [ ] **Step 6: Commit**

```bash
git add app/Services/PenyimpananFoto.php app/Http/Requests/UnggahFotoRequest.php tests/Feature/Service/PenyimpananFotoTest.php
git commit -m "feat: penyimpanan foto 16:9 dengan nama hash dan pembersihan berkas lama"
```

---

## Task 4: Alur "buka jasa"

**Files:**
- Create: `app/Http/Controllers/Api/V1/Provider/BukaJasaController.php`
- Create: `app/Http/Requests/BukaJasaRequest.php`
- Modify: `routes/api.php`, `app/Providers/AppServiceProvider.php`, `app/Policies/ServicePolicy.php`
- Test: `tests/Feature/Api/BukaJasaTest.php`

**Interfaces:**
- Consumes: `Username::dari()`, `ProviderProfile::STATUS_BELUM_DIAJUKAN`
- Produces: `POST /api/v1/provider/profile` → 201 `{data: ProfilPenyediaResource}`; `Gate::define('bukaJasa')`; `ServicePolicy::buatLayanan` mengizinkan `belum_diajukan`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/BukaJasaTest.php
namespace Tests\Feature\Api;

use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BukaJasaTest extends TestCase
{
    use RefreshDatabase;

    private function masuk(): User
    {
        $u = User::factory()->create();
        $this->actingAs($u);
        return $u;
    }

    public function test_membuka_jasa_membuat_profil_dengan_username(): void
    {
        $u = $this->masuk();
        $r = $this->postJson('/api/v1/provider/profile', [
            'displayName' => 'Budi Santoso',
            'bio' => 'Editor klip podcast empat tahun.',
            'city' => 'Surabaya',
            'skills' => ['Premiere Pro', 'CapCut'],
        ]);

        $r->assertCreated()->assertJsonPath('data.username', 'budi-santoso');
        $this->assertSame('belum_diajukan', $u->fresh()->providerProfile->verification_status);
    }

    public function test_membuka_jasa_dua_kali_ditolak(): void
    {
        $this->masuk();
        $isi = ['displayName' => 'Budi', 'city' => 'Surabaya'];
        $this->postJson('/api/v1/provider/profile', $isi)->assertCreated();
        $this->postJson('/api/v1/provider/profile', $isi)->assertStatus(409);
    }

    public function test_tamu_tidak_bisa_membuka_jasa(): void
    {
        $this->postJson('/api/v1/provider/profile', ['displayName' => 'X'])->assertStatus(401);
    }

    public function test_nama_wajib_diisi(): void
    {
        $this->masuk();
        $this->postJson('/api/v1/provider/profile', ['displayName' => ''])
            ->assertStatus(422)->assertJsonValidationErrors('displayName');
    }

    public function test_username_bentrok_dapat_akhiran(): void
    {
        ProviderProfile::factory()->create(['username' => 'budi-santoso']);
        $this->masuk();
        $r = $this->postJson('/api/v1/provider/profile', ['displayName' => 'Budi Santoso']);
        $r->assertCreated();
        $this->assertNotSame('budi-santoso', $r->json('data.username'));
        $this->assertStringStartsWith('budi-santoso', $r->json('data.username'));
    }

    public function test_editor_belum_diajukan_boleh_membuat_layanan(): void
    {
        $u = $this->masuk();
        $u->providerProfile()->create([
            'display_name' => 'Budi', 'username' => 'budi',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        $this->assertTrue($u->fresh()->can('buatLayanan'));
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=BukaJasaTest`
Expected: FAIL — 404, rute belum ada

- [ ] **Step 3: Longgarkan `ServicePolicy::buatLayanan`**

Ubah `User::bisaJual()` agar mengembalikan `true` bila `providerProfile` ada **dan** statusnya bukan `ditolak`. Alasan: editor yang belum mengajukan verifikasi harus bisa memasang karya dan layanan, kalau tidak katalog Gelombang 3 kosong. Verifikasi tetap jadi syarat **menerima order**, bukan memasang.

- [ ] **Step 4: Implementasi controller dan request**

`BukaJasaController::simpan(BukaJasaRequest $r)` — bila `$r->user()->providerProfile` sudah ada, balas 409 dengan `{"message":"Anda sudah membuka jasa."}`. Selain itu buat profil: `username` dari `Username::dari($nama)` dengan pengecekan unik berulang, `verification_status = STATUS_BELUM_DIAJUKAN`. Kembalikan 201 + `ProfilPenyediaResource`.

`BukaJasaRequest` rules: `displayName` required string max 80; `bio` nullable string max 600; `city` nullable string max 60; `skills` nullable array max 12, tiap item string max 40.

- [ ] **Step 5: Daftarkan rute dan Gate**

`routes/api.php`, di dalam grup `auth`: `Route::post('/provider/profile', [BukaJasaController::class, 'simpan']);`

`AppServiceProvider`: `Gate::define('bukaJasa', fn ($u) => $u->providerProfile === null);`

- [ ] **Step 6: Jalankan tes**

Run: `php artisan test --filter=BukaJasaTest`
Expected: PASS, 6 tes

- [ ] **Step 7: Commit**

```bash
git add app/Http/Controllers/Api/V1/Provider/BukaJasaController.php app/Http/Requests/BukaJasaRequest.php app/Models/User.php app/Policies/ServicePolicy.php app/Providers/AppServiceProvider.php routes/api.php tests/Feature/Api/BukaJasaTest.php
git commit -m "feat: alur buka jasa untuk mengubah user menjadi editor"
```

---

## Task 5: Katalog publik — daftar editor

**Files:**
- Create: `app/Http/Controllers/Api/V1/Katalog/KatalogPublikController.php`
- Create: `app/Http/Resources/EditorKartuResource.php`
- Modify: `routes/api.php`, `app/Http/Resources/ProviderCardResource.php`
- Test: `tests/Feature/Api/KatalogTest.php`

**Interfaces:**
- Consumes: `ProviderProfile::scopeTampil`, `Service::scopeFormat`
- Produces: `GET /api/v1/categories/{slug}` → `{data: CategoryResource dengan children + editorCount}`; `GET /api/v1/providers?category=&format=&sort=&q=&page=` → `{data: EditorKartuResource[], meta}`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/KatalogTest.php
namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KatalogTest extends TestCase
{
    use RefreshDatabase;

    private function editor(string $nama, string $username, array $profil = []): ProviderProfile
    {
        $u = User::factory()->create(['name' => $nama]);
        return ProviderProfile::factory()->create(array_merge([
            'user_id' => $u->id, 'display_name' => $nama, 'username' => $username,
        ], $profil));
    }

    public function test_kategori_induk_mengirim_anak_dan_hitungan(): void
    {
        $induk = Category::factory()->create(['slug' => 'iklan-promosi', 'parent_id' => null]);
        Category::factory()->create(['parent_id' => $induk->id, 'slug' => 'iklan-tiktok']);

        $this->getJson('/api/v1/categories/iklan-promosi')
            ->assertOk()
            ->assertJsonPath('data.slug', 'iklan-promosi')
            ->assertJsonCount(1, 'data.children');
    }

    public function test_kategori_tidak_ada_404_tanpa_bocor_kelas(): void
    {
        $r = $this->getJson('/api/v1/categories/entah');
        $r->assertNotFound();
        $this->assertStringNotContainsString('Category', $r->json('message'));
    }

    public function test_daftar_editor_tanpa_auth(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Budi', 'budi');
        Service::factory()->create(['provider_id' => $p->user_id, 'category_id' => $kat->id]);

        $this->getJson('/api/v1/providers?category=editing')
            ->assertOk()
            ->assertJsonPath('data.0.username', 'budi');
    }

    public function test_editor_tanpa_karya_atau_layanan_tidak_muncul(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $this->editor('Kosong', 'kosong');

        $this->getJson('/api/v1/providers?category=editing')
            ->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_saringan_format_short_menyertakan_keduanya(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $a = $this->editor('A', 'a');
        $b = $this->editor('B', 'b');
        $c = $this->editor('C', 'c');
        Service::factory()->create(['provider_id' => $a->user_id, 'category_id' => $kat->id, 'format' => 'short']);
        Service::factory()->create(['provider_id' => $b->user_id, 'category_id' => $kat->id, 'format' => 'keduanya']);
        Service::factory()->create(['provider_id' => $c->user_id, 'category_id' => $kat->id, 'format' => 'long']);

        $nama = collect($this->getJson('/api/v1/providers?category=editing&format=short')->json('data'))
            ->pluck('username')->all();

        $this->assertEqualsCanonicalizing(['a', 'b'], $nama);
    }

    public function test_kartu_memuat_bidang_yang_dibutuhkan(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Budi Santoso', 'budi-santoso', ['city' => 'Surabaya', 'skills' => ['CapCut']]);
        Service::factory()->create([
            'provider_id' => $p->user_id, 'category_id' => $kat->id, 'price_from' => 150000,
        ]);

        $kartu = $this->getJson('/api/v1/providers?category=editing')->json('data.0');
        $this->assertSame('budi-santoso', $kartu['username']);
        $this->assertSame('Surabaya', $kartu['city']);
        $this->assertSame(['CapCut'], $kartu['skills']);
        $this->assertSame(150000, $kartu['hargaMulai']);
        $this->assertNull($kartu['coverUrl']);
        $this->assertFalse($kartu['terverifikasi']);
    }

    public function test_editor_baru_tanpa_rating_ditandai_baru(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Baru', 'baru');
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'category_id' => $kat->id]);

        $kartu = $this->getJson('/api/v1/providers?category=editing')->json('data.0');
        $this->assertTrue($kartu['baru']);
        $this->assertSame(0, $kartu['reviewCount']);
    }

    public function test_kategori_kosong_mengembalikan_daftar_kosong_bukan_galat(): void
    {
        Category::factory()->create(['slug' => 'sepi']);
        $this->getJson('/api/v1/providers?category=sepi')
            ->assertOk()->assertJsonCount(0, 'data');
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=KatalogTest`
Expected: FAIL — 404

- [ ] **Step 3: Implementasi `KatalogPublikController`**

`kategori(string $slug)` — ambil `Category::where('slug',$slug)->firstOrFail()`, muat `children` dengan `withCount('services')`, hitung `editorCount` per anak lewat query `ProviderProfile::tampil()->whereHas(...)`. Kembalikan `CategoryResource`.

`editor(Request $r)` — mulai dari `ProviderProfile::tampil()->with('user')`. Saringan `category`: cari kategori, ambil id + id anaknya, lalu `where(fn($w) => $w->whereHas('services', ...)->orWhereHas('portfolio', ...))` dengan `whereIn('category_id', $id)`. Saringan `format`: `short` cocok `short|keduanya`, `long` cocok `long|keduanya`, kosong tidak menyaring. Saringan `q`: `whereHas` ke `user` (`name`), `where('display_name'|'city')`, `whereJsonContains('skills', ...)` — cukup `LIKE` pada `display_name` dan `city`, plus `whereHas('services', title LIKE)` dan `whereHas('portfolio', title LIKE)`.

Urutan: `terbukti` (bawaan) → `orderByDesc('orders_done')` lalu sisipkan editor baru setiap 5 kartu (ambil halaman, partisi `baru` dan `lama`, sisipkan satu `baru` tiap 5 `lama`); `rating` → `orderByDesc('rating_avg')`; `terbaru` → `latest()`; `termurah` → `orderBy` subquery `min(price_from)`.

`hargaMulai` dihitung **dari kategori yang sedang dibuka** — subquery `Service::where('provider_id', ...)->whereIn('category_id', $idKategori)->min('price_from')`.

- [ ] **Step 4: Implementasi `EditorKartuResource`**

```php
return [
    'id' => $this->user_id,
    'username' => $this->username,
    'displayName' => $this->display_name,
    'city' => $this->city,
    'skills' => $this->skills ?? [],
    'coverUrl' => $this->cover_path ? Storage::disk('public')->url($this->cover_path) : null,
    'avatarUrl' => $this->whenLoaded('user', fn () => $this->user->avatar),
    'ratingAvg' => (float) $this->rating_avg,
    'reviewCount' => $this->review_count,
    'ordersDone' => $this->orders_done,
    'disputesLost' => $this->disputes_lost,
    'terverifikasi' => $this->verification_status === ProviderProfile::STATUS_DISETUJUI,
    'baru' => $this->review_count === 0,
    'hargaMulai' => $this->harga_mulai !== null ? (int) $this->harga_mulai : null,
];
```

`harga_mulai` diisi controller lewat `->selectSub(...)` atau `->setAttribute()`.

- [ ] **Step 5: Daftarkan rute**

Di luar grup `auth`, setelah `/services/{slug}`:
```php
Route::get('/categories/{slug}', [KatalogPublikController::class, 'kategori']);
Route::get('/providers', [KatalogPublikController::class, 'editor']);
```

- [ ] **Step 6: Jalankan tes**

Run: `php artisan test --filter=KatalogTest`
Expected: PASS, 8 tes

- [ ] **Step 7: Commit**

```bash
git add app/Http/Controllers/Api/V1/Katalog app/Http/Resources/EditorKartuResource.php routes/api.php tests/Feature/Api/KatalogTest.php
git commit -m "feat(api): katalog publik dengan saringan kategori dan format"
```

---

## Task 6: Profil publik editor

**Files:**
- Create: `app/Http/Controllers/Api/V1/Katalog/ProfilPenyediaController.php`
- Create: `app/Http/Resources/ProfilPenyediaResource.php`
- Create: `app/Http/Resources/KaryaResource.php`
- Modify: `app/Http/Resources/PortfolioResource.php` (perbaiki `thumbnail_url` → `cover_path`), `routes/api.php`
- Test: `tests/Feature/Api/ProfilPenyediaTest.php`

**Interfaces:**
- Produces: `GET /api/v1/providers/{username}` → `{data: ProfilPenyediaResource}`; `GET /api/v1/providers/{username}/portfolio?format=` → `{data: KaryaResource[]}`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/ProfilPenyediaTest.php
namespace Tests\Feature\Api;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfilPenyediaTest extends TestCase
{
    use RefreshDatabase;

    private function editor(array $p = []): ProviderProfile
    {
        $u = User::factory()->create(['name' => 'Budi Santoso']);
        return ProviderProfile::factory()->create(array_merge([
            'user_id' => $u->id, 'display_name' => 'Budi Santoso', 'username' => 'budi-santoso',
            'city' => 'Surabaya', 'skills' => ['CapCut'], 'bio' => 'Editor podcast.',
        ], $p));
    }

    public function test_profil_publik_tanpa_auth(): void
    {
        $this->editor();
        $this->getJson('/api/v1/providers/budi-santoso')
            ->assertOk()
            ->assertJsonPath('data.username', 'budi-santoso')
            ->assertJsonPath('data.city', 'Surabaya')
            ->assertJsonPath('data.bio', 'Editor podcast.');
    }

    public function test_profil_tidak_memuat_rekening(): void
    {
        $this->editor(['bank_name' => 'BCA', 'bank_account' => '1234567890']);
        $isi = $this->getJson('/api/v1/providers/budi-santoso')->json('data');
        $this->assertArrayNotHasKey('bankAccount', $isi);
        $this->assertArrayNotHasKey('bankName', $isi);
        $this->assertStringNotContainsString('1234567890', json_encode($isi));
    }

    public function test_username_tidak_ada_404(): void
    {
        $this->getJson('/api/v1/providers/siapa')->assertNotFound();
    }

    public function test_karya_disaring_format(): void
    {
        $p = $this->editor();
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'format' => 'short', 'title' => 'Klip']);
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'format' => 'long', 'title' => 'Dokumenter']);

        $short = collect($this->getJson('/api/v1/providers/budi-santoso/portfolio?format=short')->json('data'))
            ->pluck('title')->all();
        $semua = $this->getJson('/api/v1/providers/budi-santoso/portfolio')->json('data');

        $this->assertSame(['Klip'], $short);
        $this->assertCount(2, $semua);
    }

    public function test_karya_memuat_cover_dan_durasi(): void
    {
        $p = $this->editor();
        PortfolioItem::factory()->create([
            'provider_id' => $p->user_id, 'format' => 'short',
            'duration_seconds' => 45, 'cover_path' => 'sampul/1/a.jpg',
        ]);
        $k = $this->getJson('/api/v1/providers/budi-santoso/portfolio')->json('data.0');
        $this->assertSame(45, $k['durationSeconds']);
        $this->assertNotNull($k['coverUrl']);
    }

    public function test_sengketa_kalah_terbaca(): void
    {
        $this->editor(['disputes_lost' => 2]);
        $this->assertSame(2, $this->getJson('/api/v1/providers/budi-santoso')->json('data.disputesLost'));
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=ProfilPenyediaTest`
Expected: FAIL — 404

- [ ] **Step 3: Perbaiki `PortfolioResource` yang rusak**

Sekarang membaca `$this->thumbnail_url` padahal kolomnya `cover_path` — hasilnya selalu `null`. Ganti dengan:

```php
'coverUrl' => $this->cover_path ? Storage::disk('public')->url($this->cover_path) : null,
'durationSeconds' => $this->duration_seconds,
'format' => $this->format,
```

dan hapus kunci `thumbnailUrl`.

- [ ] **Step 4: Implementasi controller dan dua Resource**

`ProfilPenyediaController::tampil(string $username)` — `ProviderProfile::with('user')->where('username',$username)->firstOrFail()`. Kembalikan `ProfilPenyediaResource` (tanpa rekening).

`portofolio(string $username, Request $r)` — profil dulu, lalu `PortfolioItem::where('provider_id', $profil->user_id)->orderBy('sort')->when($format, fn($q)=>$q->where('format',$format))->get()`.

`ProfilPenyediaResource` memuat: `username`, `displayName`, `bio`, `city`, `skills`, `coverUrl`, `avatarUrl`, `ratingAvg`, `reviewCount`, `ordersDone`, `disputesLost`, `terverifikasi`, `verifiedAt`, `jumlahKarya` (count), `hargaMulai` (min seluruh layanan aktif).

`KaryaResource`: `id`, `title`, `videoUrl`, `coverUrl`, `format`, `durationSeconds`, `description`, `sort`, `kategori` (nama anak).

- [ ] **Step 5: Daftarkan rute publik**

```php
Route::get('/providers/{username}', [ProfilPenyediaController::class, 'tampil']);
Route::get('/providers/{username}/portfolio', [ProfilPenyediaController::class, 'portofolio']);
```

Rute ini harus didaftarkan **setelah** `/providers` agar tidak tertelan.

- [ ] **Step 6: Jalankan tes**

Run: `php artisan test --filter=ProfilPenyediaTest`
Expected: PASS, 6 tes

- [ ] **Step 7: Commit**

```bash
git add app/Http/Controllers/Api/V1/Katalog/ProfilPenyediaController.php app/Http/Resources/ProfilPenyediaResource.php app/Http/Resources/KaryaResource.php app/Http/Resources/PortfolioResource.php routes/api.php tests/Feature/Api/ProfilPenyediaTest.php
git commit -m "feat(api): profil publik editor dan dinding karya"
```

---

## Task 7: CRUD portofolio

**Files:**
- Create: `app/Http/Controllers/Api/V1/Provider/PortofolioPenyediaController.php`
- Create: `app/Http/Requests/SimpanKaryaRequest.php`
- Modify: `routes/api.php`
- Test: `tests/Feature/Api/PortofolioTulisTest.php`

**Interfaces:**
- Consumes: `PenyimpananFoto::simpan()`, `UnggahFotoRequest`
- Produces: `POST|PUT|DELETE /api/v1/provider/portfolio[/{id}]`, `POST /api/v1/provider/portfolio/{id}/cover`, `POST /api/v1/provider/cover`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/PortofolioTulisTest.php
namespace Tests\Feature\Api;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortofolioTulisTest extends TestCase
{
    use RefreshDatabase;

    private function editor(): User
    {
        $u = User::factory()->create();
        ProviderProfile::factory()->create([
            'user_id' => $u->id, 'username' => 'budi',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        $this->actingAs($u);
        return $u;
    }

    public function test_menambah_karya(): void
    {
        $this->editor();
        $r = $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'Potong Podcast 5 Klip',
            'videoUrl' => 'https://youtube.com/watch?v=abc',
            'format' => 'long',
            'durationSeconds' => 480,
        ]);
        $r->assertCreated()->assertJsonPath('data.title', 'Potong Podcast 5 Klip');
        $this->assertSame('tautan', PortfolioItem::first()->video_source);
    }

    public function test_tanpa_profil_editor_ditolak(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'X', 'videoUrl' => 'https://a.b', 'format' => 'short',
        ])->assertStatus(403);
    }

    public function test_format_harus_short_atau_long(): void
    {
        $this->editor();
        $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'X', 'videoUrl' => 'https://a.b', 'format' => 'sedang',
        ])->assertStatus(422)->assertJsonValidationErrors('format');
    }

    public function test_editor_lain_tidak_bisa_mengubah(): void
    {
        $lain = PortfolioItem::factory()->create();
        $this->editor();
        $this->putJson("/api/v1/provider/portfolio/{$lain->id}", [
            'title' => 'Dibajak', 'videoUrl' => 'https://a.b', 'format' => 'short',
        ])->assertStatus(403);
    }

    public function test_menghapus_karya_sendiri(): void
    {
        $u = $this->editor();
        $k = PortfolioItem::factory()->create(['provider_id' => $u->id]);
        $this->deleteJson("/api/v1/provider/portfolio/{$k->id}")->assertOk();
        $this->assertNull(PortfolioItem::find($k->id));
    }

    public function test_unggah_sampul_karya(): void
    {
        Storage::fake('public');
        $u = $this->editor();
        $k = PortfolioItem::factory()->create(['provider_id' => $u->id]);

        $this->postJson("/api/v1/provider/portfolio/{$k->id}/cover", [
            'foto' => UploadedFile::fake()->image('sampul.jpg', 1280, 720),
        ])->assertOk();

        $this->assertNotNull($k->fresh()->cover_path);
    }

    public function test_foto_lebih_2mb_ditolak(): void
    {
        Storage::fake('public');
        $this->editor();
        $this->postJson('/api/v1/provider/cover', [
            'foto' => UploadedFile::fake()->image('besar.jpg')->size(3000),
        ])->assertStatus(422)->assertJsonValidationErrors('foto');
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=PortofolioTulisTest`
Expected: FAIL — 404

- [ ] **Step 3: Implementasi controller**

`simpan(SimpanKaryaRequest)` — `provider_id` selalu `auth()->id()`, **tidak pernah** dari masukan. `video_source = 'tautan'`. `sort` = `max(sort)+1` milik penyedia itu.

`ubah(Request, PortfolioItem $karya)` — `abort_unless($karya->provider_id === auth()->id(), 403)`.

`hapus(PortfolioItem $karya)` — sama, lalu `PenyimpananFoto::hapus($karya->cover_path)` sebelum `delete()`.

`unggahSampul(UnggahFotoRequest, PortfolioItem $karya)` — sama izinnya; `cover_path = PenyimpananFoto::simpan($r->file('foto'), auth()->id(), $karya->cover_path)`.

`unggahSampulProfil(UnggahFotoRequest)` — simpan ke `providerProfile->cover_path`.

- [ ] **Step 4: `SimpanKaryaRequest`**

Rules: `title` required max 120; `videoUrl` required url max 500; `format` required `in:short,long`; `durationSeconds` nullable integer min 1 max 36000; `categoryId` nullable exists:categories,id; `description` nullable max 300.

- [ ] **Step 5: Daftarkan rute dalam grup `auth`**

```php
Route::post('/provider/portfolio', [PortofolioPenyediaController::class, 'simpan']);
Route::put('/provider/portfolio/{karya}', [PortofolioPenyediaController::class, 'ubah']);
Route::delete('/provider/portfolio/{karya}', [PortofolioPenyediaController::class, 'hapus']);
Route::post('/provider/portfolio/{karya}/cover', [PortofolioPenyediaController::class, 'unggahSampul']);
Route::post('/provider/cover', [PortofolioPenyediaController::class, 'unggahSampulProfil']);
```

- [ ] **Step 6: Jalankan tes**

Run: `php artisan test --filter=PortofolioTulisTest`
Expected: PASS, 7 tes

- [ ] **Step 7: Commit**

```bash
git add app/Http/Controllers/Api/V1/Provider/PortofolioPenyediaController.php app/Http/Requests/SimpanKaryaRequest.php routes/api.php tests/Feature/Api/PortofolioTulisTest.php
git commit -m "feat(api): crud portofolio editor dengan unggah sampul"
```

---

## Task 8: CRUD layanan

**Files:**
- Create: `app/Http/Controllers/Api/V1/Provider/LayananPenyediaController.php`
- Create: `app/Http/Requests/SimpanLayananRequest.php`
- Create: `app/Http/Resources/LayananSayaResource.php`
- Modify: `routes/api.php`
- Test: `tests/Feature/Api/LayananTulisTest.php`

**Interfaces:**
- Produces: `POST|PUT|DELETE /api/v1/provider/services[/{id}]`; `GET /api/v1/provider/services` (daftar milik sendiri, termasuk draft).

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/LayananTulisTest.php
namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LayananTulisTest extends TestCase
{
    use RefreshDatabase;

    private function editor(): User
    {
        $u = User::factory()->create();
        ProviderProfile::factory()->create([
            'user_id' => $u->id, 'username' => 'budi',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        $this->actingAs($u);
        return $u;
    }

    public function test_membuat_layanan_dengan_slug_otomatis(): void
    {
        $kat = Category::factory()->create();
        $this->editor();
        $r = $this->postJson('/api/v1/provider/services', [
            'title' => 'Iklan TikTok 30 Detik',
            'categoryId' => $kat->id,
            'description' => 'Iklan vertikal untuk produk.',
            'priceFrom' => 200000,
            'deliveryDays' => 3,
            'revisions' => 1,
            'format' => 'short',
        ]);
        $r->assertCreated()->assertJsonPath('data.slug', 'iklan-tiktok-30-detik');
        $this->assertSame('aktif', Service::first()->status);
    }

    public function test_slug_bentrok_dapat_akhiran(): void
    {
        $kat = Category::factory()->create();
        $this->editor();
        $isi = fn () => [
            'title' => 'Reels', 'categoryId' => $kat->id, 'description' => 'x',
            'priceFrom' => 100000, 'format' => 'short',
        ];
        $this->postJson('/api/v1/provider/services', $isi())->assertCreated();
        $r = $this->postJson('/api/v1/provider/services', $isi());
        $r->assertCreated();
        $this->assertNotSame('reels', $r->json('data.slug'));
    }

    public function test_harga_negatif_ditolak(): void
    {
        $kat = Category::factory()->create();
        $this->editor();
        $this->postJson('/api/v1/provider/services', [
            'title' => 'X', 'categoryId' => $kat->id, 'description' => 'x',
            'priceFrom' => -1, 'format' => 'short',
        ])->assertStatus(422)->assertJsonValidationErrors('priceFrom');
    }

    public function test_menonaktifkan_layanan_tidak_menghapus(): void
    {
        $u = $this->editor();
        $s = Service::factory()->create(['provider_id' => $u->id]);
        $this->deleteJson("/api/v1/provider/services/{$s->id}")->assertOk();
        $this->assertSame('disembunyikan', $s->fresh()->status);
    }

    public function test_editor_lain_tidak_bisa_mengubah(): void
    {
        $kat = Category::factory()->create();
        $lain = Service::factory()->create();
        $this->editor();
        $this->putJson("/api/v1/provider/services/{$lain->id}", [
            'title' => 'Bajak', 'categoryId' => $kat->id, 'description' => 'x',
            'priceFrom' => 1, 'format' => 'short',
        ])->assertStatus(403);
    }

    public function test_daftar_layanan_sendiri_termasuk_draft(): void
    {
        $u = $this->editor();
        Service::factory()->create(['provider_id' => $u->id, 'status' => 'draft']);
        $this->getJson('/api/v1/provider/services')->assertOk()->assertJsonCount(1, 'data');
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=LayananTulisTest`
Expected: FAIL — 404

- [ ] **Step 3: Implementasi controller**

`simpan(SimpanLayananRequest)` — `provider_id = auth()->id()`. `slug` dari `Str::slug($title)`, akhiran angka bila bentrok. `status = 'aktif'` (bukan draft — editor menekan simpan berarti siap tampil; draft hanya untuk yang dibuat admin).

`ubah(Request, Service $layanan)` — `abort_unless($layanan->provider_id === auth()->id(), 403)`. Slug **tidak** diubah saat judul berubah, karena URL layanan bisa dibagikan.

`hapus(Service $layanan)` — ubah `status = STATUS_DISEMBUNYIKAN`, jangan `delete()`. Riwayat order merujuk layanan ini.

- [ ] **Step 4: `SimpanLayananRequest`**

`title` required max 120; `categoryId` required exists:categories,id; `description` required max 2000; `priceFrom` required numeric min 1 max 999999999; `deliveryDays` required integer 1..90; `revisions` required integer 0..10; `format` required in:short,long,keduanya; `includes` nullable array max 12.

- [ ] **Step 5: Daftarkan rute dan jalankan tes**

```php
Route::get('/provider/services', [LayananPenyediaController::class, 'daftar']);
Route::post('/provider/services', [LayananPenyediaController::class, 'simpan']);
Route::put('/provider/services/{layanan}', [LayananPenyediaController::class, 'ubah']);
Route::delete('/provider/services/{layanan}', [LayananPenyediaController::class, 'hapus']);
```

Run: `php artisan test --filter=LayananTulisTest`
Expected: PASS, 6 tes

- [ ] **Step 6: Commit**

```bash
git add app/Http/Controllers/Api/V1/Provider/LayananPenyediaController.php app/Http/Requests/SimpanLayananRequest.php app/Http/Resources/LayananSayaResource.php routes/api.php tests/Feature/Api/LayananTulisTest.php
git commit -m "feat(api): crud layanan editor dengan slug otomatis"
```

---

## Task 9: CRUD kategori admin

**Files:**
- Create: `app/Http/Controllers/Api/V1/Admin/KategoriAdminController.php`
- Create: `app/Http/Requests/SimpanKategoriRequest.php`
- Modify: `routes/api.php`
- Test: `tests/Feature/Api/KategoriAdminTest.php`

**Interfaces:**
- Consumes: `CategoryPolicy`
- Produces: `POST|PUT|DELETE /api/v1/admin/categories[/{id}]`; `GET /api/v1/admin/categories`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Api/KategoriAdminTest.php
namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KategoriAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_membuat_kategori_induk(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $r = $this->postJson('/api/v1/admin/categories', ['name' => 'Iklan & Promosi']);
        $r->assertCreated()->assertJsonPath('data.slug', 'iklan-promosi');
        $this->assertNull(Category::first()->parent_id);
    }

    public function test_admin_membuat_anak(): void
    {
        $induk = Category::factory()->create(['parent_id' => null]);
        $this->actingAs(User::factory()->admin()->create());
        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Iklan TikTok', 'parentId' => $induk->id,
        ])->assertCreated()->assertJsonPath('data.parentId', $induk->id);
    }

    public function test_anak_tidak_boleh_punya_anak(): void
    {
        $induk = Category::factory()->create(['parent_id' => null]);
        $anak = Category::factory()->create(['parent_id' => $induk->id]);
        $this->actingAs(User::factory()->admin()->create());
        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Terlalu Dalam', 'parentId' => $anak->id,
        ])->assertStatus(422)->assertJsonValidationErrors('parentId');
    }

    public function test_pengguna_biasa_ditolak(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/v1/admin/categories', ['name' => 'X'])->assertStatus(403);
    }

    public function test_kategori_dengan_layanan_tidak_bisa_dihapus(): void
    {
        $kat = Category::factory()->create();
        \App\Models\Service::factory()->create(['category_id' => $kat->id]);
        $this->actingAs(User::factory()->admin()->create());
        $this->deleteJson("/api/v1/admin/categories/{$kat->id}")->assertStatus(409);
    }

    public function test_kategori_kosong_bisa_dinonaktifkan(): void
    {
        $kat = Category::factory()->create();
        $this->actingAs(User::factory()->admin()->create());
        $this->deleteJson("/api/v1/admin/categories/{$kat->id}")->assertOk();
        $this->assertFalse((bool) $kat->fresh()->is_active);
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=KategoriAdminTest`
Expected: FAIL — 404

- [ ] **Step 3: Implementasi controller dan request**

`simpan` — `slug` dari `Str::slug($name)`, akhiran angka bila bentrok. `parentId` divalidasi: bila diisi, kategorinya harus `parent_id === null` (dua tingkat saja).

`hapus` — bila punya layanan aktif, balas 409 `{"message":"Kategori masih dipakai layanan."}`. Bila kosong, `is_active = false` (jangan hapus — riwayat order merujuknya).

`SimpanKategoriRequest`: `name` required max 60; `parentId` nullable exists:categories,id; `icon` nullable max 40; `sort` nullable integer min 0.

- [ ] **Step 4: Daftarkan rute dalam grup admin, jalankan tes**

```php
Route::get('/categories', [KategoriAdminController::class, 'daftar']);
Route::post('/categories', [KategoriAdminController::class, 'simpan']);
Route::put('/categories/{kategori}', [KategoriAdminController::class, 'ubah']);
Route::delete('/categories/{kategori}', [KategoriAdminController::class, 'hapus']);
```

Run: `php artisan test --filter=KategoriAdminTest`
Expected: PASS, 6 tes

- [ ] **Step 5: Commit**

```bash
git add app/Http/Controllers/Api/V1/Admin/KategoriAdminController.php app/Http/Requests/SimpanKategoriRequest.php routes/api.php tests/Feature/Api/KategoriAdminTest.php
git commit -m "feat(api): crud kategori dua tingkat untuk admin"
```

---

## Task 10: Seeder diperbarui

**Files:**
- Modify: `database/seeders/DatabaseSeeder.php`
- Modify: `tests/Feature/Database/SeederTest.php`
- Test: `tests/Feature/Database/SeederKatalogTest.php`

**Interfaces:**
- Produces: enam penyedia dengan `username`; lima layanan dengan `format`; tiga karya dengan `format`, `duration_seconds`, `video_source='tautan'`.

- [ ] **Step 1: Tulis tes yang gagal**

```php
<?php
// tests/Feature/Database/SeederKatalogTest.php
namespace Tests\Feature\Database;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederKatalogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_semua_penyedia_punya_username(): void
    {
        $this->assertSame(0, ProviderProfile::whereNull('username')->count());
    }

    public function test_semua_layanan_punya_format_sah(): void
    {
        $sah = ['short', 'long', 'keduanya'];
        foreach (Service::all() as $s) {
            $this->assertContains($s->format, $sah);
        }
    }

    public function test_semua_karya_punya_format_dan_sumber(): void
    {
        $this->assertSame(0, PortfolioItem::whereNull('format')->count());
        foreach (PortfolioItem::all() as $k) {
            $this->assertContains($k->format, ['short', 'long']);
            $this->assertSame('tautan', $k->video_source);
        }
    }

    public function test_seeder_idempoten(): void
    {
        $sebelum = [ProviderProfile::count(), Service::count(), PortfolioItem::count()];
        $this->seed();
        $this->assertSame($sebelum, [ProviderProfile::count(), Service::count(), PortfolioItem::count()]);
    }
}
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `php artisan test --filter=SeederKatalogTest`
Expected: FAIL — `username` null

- [ ] **Step 3: Perbarui seeder**

Setiap `ProviderProfile::updateOrCreate` diberi `username` (slug dari display name). Setiap `Service` diberi `format` sesuai judulnya: "Potong podcast" → `long`, "Iklan TikTok" → `short`, "Reels" → `short`, "Animasi logo" → `short`, "Animasi explainer" → `keduanya`. Setiap `PortfolioItem` diberi `format`, `duration_seconds`, `video_source => 'tautan'`.

Tambahkan **enam karya** baru (sekarang hanya tiga, semuanya milik satu penyedia) supaya setiap penyedia terverifikasi punya minimal satu karya — tanpa itu, halaman katalog hanya menampilkan satu editor.

- [ ] **Step 4: Jalankan migrasi dan tes**

Run: `php artisan migrate:fresh --seed --force && php artisan test --filter=SeederKatalogTest`
Expected: PASS, 4 tes

- [ ] **Step 5: Jalankan seluruh tes backend**

Run: `php artisan test`
Expected: PASS, minimal 130 tes (100 lama + 30 baru)

- [ ] **Step 6: Commit**

```bash
git add database/seeders/DatabaseSeeder.php tests/Feature/Database
git commit -m "feat(seeder): username, format, dan karya untuk setiap editor"
```

---

## Task 11: Halaman katalog — tiga tingkat

**Files:**
- Create: `src/types/katalog.ts`, `src/lib/useKatalog.ts`
- Create: `src/pages/public/KategoriIndexPage.tsx`, `KategoriIndukPage.tsx`, `KategoriAnakPage.tsx`
- Create: `src/features/katalog/KartuEditor.tsx`, `TabFormat.tsx`
- Modify: `src/router.tsx`
- Test: `src/features/katalog/__tests__/KartuEditor.test.tsx`, `TabFormat.test.tsx`

**Interfaces:**
- Consumes: `GET /api/v1/categories/{slug}`, `GET /api/v1/providers`
- Produces: `EditorKartu` (TS), `useKatalogInduk(slug)`, `useEditorTersaring(saringan)`, komponen `<KartuEditor editor={…} />`, `<TabFormat nilai={…} onUbah={…} tersedia={…} />`

- [ ] **Step 1: Tulis tipe**

`src/types/katalog.ts`:

```ts
export type FormatVideo = 'short' | 'long' | 'keduanya'

export interface EditorKartu {
  id: number
  username: string
  displayName: string
  city: string | null
  skills: string[]
  coverUrl: string | null
  avatarUrl: string | null
  ratingAvg: number
  reviewCount: number
  ordersDone: number
  disputesLost: number
  terverifikasi: boolean
  baru: boolean
  hargaMulai: number | null
}

export interface Karya {
  id: number
  title: string
  videoUrl: string | null
  coverUrl: string | null
  format: 'short' | 'long'
  durationSeconds: number | null
  description: string | null
  sort: number
}

export type UrutKatalog = 'terbukti' | 'rating' | 'terbaru' | 'termurah'
```

- [ ] **Step 2: Tulis tes komponen yang gagal**

```tsx
// src/features/katalog/__tests__/KartuEditor.test.tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { KartuEditor } from '../KartuEditor'
import type { EditorKartu as T } from '@/types/katalog'

const dasar: T = {
  id: 4, username: 'budi-santoso', displayName: 'Budi Santoso', city: 'Surabaya',
  skills: ['CapCut'], coverUrl: null, avatarUrl: null, ratingAvg: 0, reviewCount: 0,
  ordersDone: 0, disputesLost: 0, terverifikasi: false, baru: true, hargaMulai: null,
}

const bungkus = (e: T) =>
  render(<MemoryRouter><KartuEditor editor={e} /></MemoryRouter>)

it('menampilkan nama dan tautan profil', () => {
  bungkus(dasar)
  expect(screen.getByRole('link')).toHaveAttribute('href', '/penyedia/budi-santoso')
  expect(screen.getByText('Budi Santoso')).toBeInTheDocument()
})

it('editor baru tidak menampilkan rating nol', () => {
  bungkus(dasar)
  expect(screen.queryByText(/★ 0/)).toBeNull()
  expect(screen.getByText('Baru')).toBeInTheDocument()
})

it('menampilkan rating saat sudah ada ulasan', () => {
  bungkus({ ...dasar, baru: false, ratingAvg: 4.8, reviewCount: 37 })
  expect(screen.getByText(/4\.8/)).toBeInTheDocument()
  expect(screen.queryByText('Baru')).toBeNull()
})

it('tanpa foto memakai sampul abu-abu, bukan gambar rusak', () => {
  bungkus(dasar)
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByTestId('sampul-kosong')).toBeInTheDocument()
})

it('menampilkan harga mulai bila ada', () => {
  bungkus({ ...dasar, hargaMulai: 150000 })
  expect(screen.getByText(/Rp150\.000/)).toBeInTheDocument()
})

it('menyembunyikan harga bila kosong', () => {
  bungkus(dasar)
  expect(screen.queryByText(/mulai Rp/)).toBeNull()
})
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run src/features/katalog`
Expected: FAIL — modul tidak ada

- [ ] **Step 4: Implementasi `KartuEditor`**

Sampul 16:9 di atas (`aspect-video`), lencana verifikasi di pojok, nama + rating sebaris, kota · order selesai, skills, harga mulai di kaki. Bila `coverUrl` null → `<div data-testid="sampul-kosong">` berlatar `bg-kaca` dengan ikon `Clapperboard`. Seluruh kartu dibungkus `<Link to={`/penyedia/${username}`}>`. Bila `baru` → `<Badge tone="info">Baru</Badge>` di tempat rating.

- [ ] **Step 5: Implementasi `TabFormat`**

Tiga tombol `Semua / Short Video / Long Video`. `tersedia` berisi format yang punya isi; tab yang tidak tersedia **tidak dirender**. `role="tablist"`, tombol aktif `aria-selected`.

- [ ] **Step 6: Implementasi tiga halaman katalog**

`KategoriIndexPage` — grid lima induk, tiap kartu menyebut jumlah subkategori dan jumlah editor. Memakai `useKategori()` yang sudah ada.

`KategoriIndukPage` — daftar anak dari `useKatalogInduk(slug)`; tiap anak menaut ke `/kategori/{induk}/{anak}`.

`KategoriAnakPage` — `TabFormat` + grid `KartuEditor` + keadaan kosong "Belum ada editor di kategori ini" dengan tautan ke kategori induk. Bila tidak ada editor sama sekali, tampilkan ajakan "Jadi editor pertama" yang menaut ke `/penyedia/buka`.

- [ ] **Step 7: Perbarui `router.tsx`**

Ganti placeholder `kategori` dengan tiga rute:

```tsx
{ path: 'kategori', element: <KategoriIndexPage /> },
{ path: 'kategori/:induk', element: <KategoriIndukPage /> },
{ path: 'kategori/:induk/:anak', element: <KategoriAnakPage /> },
```

- [ ] **Step 8: Jalankan tes dan `tsc`**

Run: `npx vitest run src/features/katalog && npx tsc -b`
Expected: PASS, 10 tes; tsc bersih

- [ ] **Step 9: Commit**

```bash
git add src/types/katalog.ts src/lib/useKatalog.ts src/pages/public src/features/katalog src/router.tsx
git commit -m "feat(frontend): tiga halaman katalog dengan tab format dan kartu editor"
```

---

## Task 12: Halaman profil editor

**Files:**
- Create: `src/pages/public/ProfilEditorPage.tsx`
- Create: `src/features/katalog/DindingKarya.tsx`
- Create: `src/lib/usePenyedia.ts`
- Modify: `src/router.tsx`
- Test: `src/features/katalog/__tests__/DindingKarya.test.tsx`

**Interfaces:**
- Consumes: `GET /api/v1/providers/{username}`, `GET /api/v1/providers/{username}/portfolio`
- Produces: `useProfilEditor(username)`, `useKaryaEditor(username, format)`, `<DindingKarya karya={…} />`

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
// src/features/katalog/__tests__/DindingKarya.test.tsx
import { render, screen } from '@testing-library/react'
import { DindingKarya } from '../DindingKarya'
import type { Karya } from '@/types/katalog'

const karya: Karya[] = [
  { id: 1, title: 'Klip Podcast', videoUrl: 'https://a.b', coverUrl: '/x.jpg',
    format: 'long', durationSeconds: 480, description: null, sort: 1 },
  { id: 2, title: 'Iklan TikTok', videoUrl: 'https://a.b', coverUrl: null,
    format: 'short', durationSeconds: 30, description: null, sort: 2 },
]

it('menampilkan judul setiap karya', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getByText('Klip Podcast')).toBeInTheDocument()
  expect(screen.getByText('Iklan TikTok')).toBeInTheDocument()
})

it('menampilkan durasi dalam bentuk menit bila lebih dari 60 detik', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getByText('8:00')).toBeInTheDocument()
  expect(screen.getByText('0:30')).toBeInTheDocument()
})

it('karya tanpa sampul tetap punya kotak', () => {
  render(<DindingKarya karya={karya} />)
  expect(screen.getAllByTestId('karya-tanpa-sampul')).toHaveLength(1)
})

it('tautan membuka tab baru', () => {
  render(<DindingKarya karya={karya} />)
  const tautan = screen.getAllByRole('link')[0]
  expect(tautan).toHaveAttribute('target', '_blank')
  expect(tautan).toHaveAttribute('rel', 'noopener noreferrer')
})

it('keadaan kosong punya pesan', () => {
  render(<DindingKarya karya={[]} />)
  expect(screen.getByText(/belum memasang karya/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/features/katalog/__tests__/DindingKarya`
Expected: FAIL

- [ ] **Step 3: Implementasi `DindingKarya`**

Grid 3 kolom di ≥768px, 2 di ponsel. Tiap item: sampul `aspect-video` (atau kotak abu-abu `data-testid="karya-tanpa-sampul"`), durasi di pojok kanan bawah (`m:ss`), judul di bawah, lencana format kecil. Seluruh item `<a target="_blank" rel="noopener noreferrer" href={videoUrl}>`.

- [ ] **Step 4: Implementasi `ProfilEditorPage`**

Header: foto sampul besar (atau gradien bila kosong), avatar bulat, nama, lencana verifikasi, kota, rating · ulasan · order selesai, tombol "Mulai percakapan" (disabled, label "Gelombang 4"), bio, skills. Bila `disputesLost > 0` → baris kecil amber "N pernah kalah sengketa". Lalu `TabFormat` + `DindingKarya`, lalu daftar layanan, lalu ulasan.

- [ ] **Step 5: Daftarkan rute dan jalankan tes**

```tsx
{ path: 'penyedia/:username', element: <ProfilEditorPage /> },
```

Run: `npx vitest run && npx tsc -b`
Expected: PASS; tsc bersih

- [ ] **Step 6: Commit**

```bash
git add src/pages/public/ProfilEditorPage.tsx src/features/katalog/DindingKarya.tsx src/lib/usePenyedia.ts src/router.tsx
git commit -m "feat(frontend): profil publik editor dengan dinding karya"
```

---

## Task 13: Detail layanan dan kelola portofolio

**Files:**
- Create: `src/pages/public/LayananDetailPage.tsx`
- Create: `src/pages/provider/ProviderPortfolioPage.tsx`
- Create: `src/pages/provider/BukaJasaPage.tsx`
- Create: `src/features/provider/FormKarya.tsx`, `UnggahFoto.tsx`
- Modify: `src/router.tsx`, `src/components/layout/Sidebar.tsx`, `src/features/provider/ProviderServicesPage.tsx`
- Test: `src/features/provider/__tests__/FormKarya.test.tsx`

**Interfaces:**
- Consumes: `POST /api/v1/provider/profile`, `POST|PUT|DELETE /api/v1/provider/portfolio`, `POST /api/v1/provider/portfolio/{id}/cover`, `POST /api/v1/provider/cover`, `POST /api/v1/provider/services`
- Produces: `<FormKarya />`, `<UnggahFoto onUnggah={…} />`

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
// src/features/provider/__tests__/FormKarya.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormKarya } from '../FormKarya'

it('menolak tautan kosong', async () => {
  const kirim = vi.fn()
  render(<FormKarya onKirim={kirim} />)
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
  expect(screen.getByText(/wajib diisi/i)).toBeInTheDocument()
})

it('menolak tautan yang bukan url', async () => {
  const kirim = vi.fn()
  render(<FormKarya onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'bukan-url')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).not.toHaveBeenCalled()
})

it('mengirim data yang sah', async () => {
  const kirim = vi.fn()
  render(<FormKarya onKirim={kirim} />)
  await userEvent.type(screen.getByLabelText(/judul/i), 'Klip Podcast')
  await userEvent.type(screen.getByLabelText(/tautan video/i), 'https://youtu.be/abc')
  await userEvent.selectOptions(screen.getByLabelText(/format/i), 'long')
  await userEvent.click(screen.getByRole('button', { name: /simpan/i }))
  expect(kirim).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Klip Podcast', format: 'long' }),
  )
})

it('menampilkan galat server', () => {
  render(<FormKarya onKirim={vi.fn()} galatServer="Tautan sudah dipakai." />)
  expect(screen.getByRole('alert')).toHaveTextContent('Tautan sudah dipakai.')
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/features/provider/__tests__/FormKarya`
Expected: FAIL

- [ ] **Step 3: Implementasi `FormKarya`**

React Hook Form + Zod. Kolom: Judul (wajib, ≤120), Tautan video (wajib, URL valid), Format (select short/long, wajib), Durasi detik (opsional, angka), Kategori (select dua tingkat, opsional), Deskripsi (opsional, ≤300). Tombol Simpan. `galatServer` tampil `role="alert"`. Pesan validasi Indonesia.

- [ ] **Step 4: Implementasi `UnggahFoto`**

Input `type="file"` `accept="image/*"`. Sebelum kirim: cek `file.size > 2 * 1024 * 1024` → tampilkan "Ukuran foto maksimal 2 MB." tanpa memanggil server. Tampilkan pratinjau lewat `URL.createObjectURL`. Tombol "Ganti foto" saat sudah ada.

- [ ] **Step 5: Implementasi tiga halaman**

`LayananDetailPage` — sampul, judul, harga acuan, estimasi hari, revisi, apa yang didapat, kartu editor, dinding karya editor, tombol "Mulai percakapan" (disabled, G4).

`ProviderPortfolioPage` — daftar karya milik sendiri dengan tombol ubah/hapus, tombol "Tambah karya" membuka `FormKarya`, `UnggahFoto` untuk sampul profil. Perlu masuk.

`BukaJasaPage` — form nama tampilan, bio, kota, skills (input tag), unggah sampul. Perlu masuk, dan hanya bila belum punya profil.

- [ ] **Step 6: Perbarui router, sidebar, dan halaman layanan**

Rute baru: `layanan/:slug`, `penyedia/portofolio` (dalam grup perlu masuk), `penyedia/buka`.

Sidebar: tambah `{ to: '/penyedia/portofolio', label: 'Portofolio', Ikon: Images }` di kelompok penyedia.

`ProviderServicesPage`: aktifkan tombol "Layanan baru" — tautkan ke form layanan (boleh modal atau halaman; pilih modal agar tidak menambah rute).

- [ ] **Step 7: Jalankan tes, tsc, dan build**

Run: `npx vitest run && npx tsc -b && npx vite build`
Expected: PASS; tsc bersih; build nol peringatan

- [ ] **Step 8: Commit**

```bash
git add src/pages src/features/provider src/router.tsx src/components/layout/Sidebar.tsx
git commit -m "feat(frontend): detail layanan, kelola portofolio, dan alur buka jasa"
```

---

## Task 14: Pemeriksaan akhir

**Files:**
- Modify: `frontend/README.md`, `DESIGN.md`, `.superpowers/sdd/2026-11-18-gelombang-3.md`

- [ ] **Step 1: Jalankan seluruh tes backend**

Run: `php artisan test`
Expected: PASS, minimal 130 tes

- [ ] **Step 2: Jalankan seluruh tes frontend, tsc, dan build**

Run: `cd frontend && npx vitest run && npx tsc -b && npx vite build`
Expected: PASS; tsc bersih; build nol peringatan

- [ ] **Step 3: Verifikasi setiap tautan beranda menuju halaman yang ada**

Buka `http://localhost:8000/`, kumpulkan semua `a[href]`, lalu buka satu per satu. Setiap tautan internal harus mengembalikan 200 dan **bukan** halaman 404 milik SPA.

Expected: nol 404.

- [ ] **Step 4: Ukur kontras enam halaman baru, dua mode**

Pakai `antislop-human/contrast-check.py` pada setiap pasangan warna yang muncul di: kartu editor, tab format, dinding karya, header profil, form karya, halaman kategori. Catat di `.superpowers/kontras.json`.

Expected: nol pasangan di bawah 4.5:1, kecuali kontrol nonaktif (dikecualikan WCAG 1.4.3).

- [ ] **Step 5: Uji 375 px**

Enam halaman baru × 2 mode, di lebar 375, 320, 768, 1440. Expected: nol luapan horizontal, nol galat konsol.

- [ ] **Step 6: Perbarui dokumentasi**

`frontend/README.md` — peta rute baru, status tiap halaman. `DESIGN.md` — alasan kartu editor (foto di atas), tab format, dan lencana "Baru". `.superpowers/sdd/2026-11-18-gelombang-3.md` — catatan kemajuan.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: pemeriksaan akhir gelombang 3 — tautan, kontras, 375px, dokumentasi"
```

---

## Peta Ketergantungan

```
Task 1 (skema) ─┬─→ Task 2 (username) ─→ Task 4 (buka jasa)
                ├─→ Task 3 (foto) ─────→ Task 7 (portofolio tulis)
                ├─→ Task 5 (katalog) ──→ Task 6 (profil publik)
                └─→ Task 8 (layanan tulis), Task 9 (kategori admin)

Task 10 (seeder) bergantung pada Task 1.
Task 11 (halaman katalog) bergantung pada Task 5 + 6.
Task 12 (profil) bergantung pada Task 6.
Task 13 (tulis frontend) bergantung pada Task 4 + 7 + 8.
Task 14 terakhir.
```

Task 2, 3, 8, dan 9 bisa dikerjakan paralel setelah Task 1.
