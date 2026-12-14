<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Dispute;
use App\Models\Message;
use App\Models\Offer;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Endpoint baca. Yang diuji: bentuk jawaban, batas akses, dan penomoran.
 * Bentuk jawaban adalah kontrak — frontend sudah dibangun di atasnya.
 */
class ReadApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
        $this->seed(DemoSeeder::class);
    }

    private function masuk(string $email = 'rani@contoh.id'): User
    {
        $u = User::where('email', $email)->firstOrFail();
        $this->actingAs($u);

        return $u;
    }

    // ---- kategori ----

    public function test_kategori_publik_berbentuk_pohon_dua_tingkat(): void
    {
        $res = $this->getJson('/api/v1/categories')->assertOk();

        $data = $res->json('data');
        $this->assertCount(5, $data);
        $this->assertArrayHasKey('children', $data[0]);
        $this->assertCount(3, $data[0]['children']);
        $this->assertSame('Iklan & Promosi', $data[0]['name']);
    }

    public function test_kategori_memuat_jumlah_layanan(): void
    {
        $data = $this->getJson('/api/v1/categories')->json('data');

        $this->assertArrayHasKey('servicesCount', $data[0]);
    }

    // ---- layanan ----

    public function test_layanan_publik_hanya_yang_aktif(): void
    {
        $draf = Service::factory()->draft()->create([
            'provider_id' => User::where('email', 'budi@contoh.id')->value('id'),
        ]);

        $kode = collect($this->getJson('/api/v1/services')->assertOk()->json('data'))
            ->pluck('id');

        $this->assertNotContains($draf->id, $kode);
        $this->assertSame(5, $kode->count());
    }

    public function test_layanan_bisa_disaring_kategori(): void
    {
        $kat = Category::where('slug', 'iklan-tiktok')->firstOrFail();

        $data = $this->getJson("/api/v1/services?category={$kat->slug}")->assertOk()->json('data');

        $this->assertCount(1, $data);
        $this->assertSame('Iklan TikTok 30 detik untuk produk', $data[0]['title']);
    }

    public function test_layanan_bisa_dicari(): void
    {
        $data = $this->getJson('/api/v1/services?q=animasi')->assertOk()->json('data');

        $this->assertGreaterThanOrEqual(2, count($data));
        foreach ($data as $s) {
            $this->assertStringContainsStringIgnoringCase('animasi', $s['title'].' '.$s['description']);
        }
    }

    public function test_detail_layanan_memuat_penyedia_dan_portofolio(): void
    {
        $layanan = Service::where('slug', 'potong-podcast-5-klip')->firstOrFail();

        $d = $this->getJson("/api/v1/services/{$layanan->slug}")->assertOk()->json('data');

        $this->assertSame('Potong podcast jadi 5 klip vertikal', $d['title']);
        $this->assertSame(850000, $d['priceFrom']);
        $this->assertArrayHasKey('provider', $d);
        $this->assertSame('Budi Edit', $d['provider']['displayName']);
        $this->assertSame(4.8, $d['provider']['ratingAvg']);
        $this->assertArrayHasKey('portfolio', $d);
    }

    public function test_layanan_tidak_ada_404(): void
    {
        $this->getJson('/api/v1/services/tidak-ada')->assertNotFound();
    }

    // ---- order ----

    public function test_daftar_order_hanya_milik_saya(): void
    {
        $this->masuk('rani@contoh.id');

        $data = $this->getJson('/api/v1/orders')->assertOk()->json('data');

        $this->assertCount(7, $data);
        foreach ($data as $o) {
            $this->assertContains($o['sisi'], ['pelanggan', 'penyedia']);
        }
    }

    public function test_daftar_order_bisa_disaring_status(): void
    {
        $this->masuk('rani@contoh.id');

        $data = $this->getJson('/api/v1/orders?status=dikerjakan')->assertOk()->json('data');

        $this->assertCount(1, $data);
        $this->assertSame('C8P4', $data[0]['code']);
    }

    public function test_penyedia_melihat_order_dari_sisi_penyedia(): void
    {
        $this->masuk('budi@contoh.id');

        $data = collect($this->getJson('/api/v1/orders')->assertOk()->json('data'));

        $c8p4 = $data->firstWhere('code', 'C8P4');
        $this->assertSame('penyedia', $c8p4['sisi']);
        $this->assertTrue($c8p4['terlambat']);
    }

    public function test_detail_order_memuat_timeline_dan_pihak(): void
    {
        $this->masuk('rani@contoh.id');

        $d = $this->getJson('/api/v1/orders/C8P4')->assertOk()->json('data');

        $this->assertSame('C8P4', $d['code']);
        $this->assertSame(1200000, $d['price']);
        $this->assertSame('dikerjakan', $d['status']);
        $this->assertTrue($d['terlambat']);
        $this->assertArrayHasKey('customer', $d);
        $this->assertArrayHasKey('provider', $d);
        $this->assertArrayHasKey('events', $d);
        $this->assertGreaterThan(0, count($d['events']));
        $this->assertArrayHasKey('dispute', $d);
        $this->assertSame('S1', $d['dispute']['code']);
    }

    public function test_order_orang_lain_403(): void
    {
        $this->masuk('yoga@contoh.id');

        $this->getJson('/api/v1/orders/A7K2')->assertForbidden();
    }

    public function test_order_tamu_401(): void
    {
        $this->getJson('/api/v1/orders')->assertUnauthorized();
    }

    // ---- percakapan ----

    public function test_daftar_percakapan_milik_saya(): void
    {
        $this->masuk('rani@contoh.id');

        $data = $this->getJson('/api/v1/conversations')->assertOk()->json('data');

        $this->assertCount(4, $data);
        $this->assertArrayHasKey('lastMessage', $data[0]);
        $this->assertArrayHasKey('unreadCount', $data[0]);
    }

    public function test_detail_percakapan_memuat_pesan_berurut(): void
    {
        $this->masuk('rani@contoh.id');

        $d = $this->getJson('/api/v1/conversations/C1')->assertOk()->json('data');

        $this->assertSame('C1', $d['code']);
        $this->assertGreaterThan(0, count($d['messages']));

        $waktu = array_column($d['messages'], 'createdAt');
        $urut = $waktu;
        sort($urut);
        $this->assertSame($urut, $waktu, 'pesan harus berurut naik');
    }

    public function test_admin_tidak_bisa_membaca_percakapan(): void
    {
        $this->masuk('dimas@marketplaceshortvideo.id');

        $this->getJson('/api/v1/conversations/C1')->assertForbidden();
    }

    // ---- penawaran ----

    public function test_penawaran_milik_saya(): void
    {
        $this->masuk('rani@contoh.id');

        $data = $this->getJson('/api/v1/offers')->assertOk()->json('data');

        $this->assertGreaterThan(0, count($data));
        $this->assertArrayHasKey('price', $data[0]);
        $this->assertArrayHasKey('expiresAt', $data[0]);
    }

    // ---- sengketa ----

    public function test_sengketa_milik_saya(): void
    {
        $this->masuk('rani@contoh.id');

        $data = $this->getJson('/api/v1/disputes')->assertOk()->json('data');

        $this->assertCount(2, $data);
    }

    public function test_admin_melihat_semua_sengketa(): void
    {
        $this->masuk('dimas@marketplaceshortvideo.id');

        $data = $this->getJson('/api/v1/disputes')->assertOk()->json('data');

        $this->assertCount(2, $data);
    }

    // ---- antrean admin ----

    public function test_antrean_verifikasi_hanya_untuk_admin(): void
    {
        $this->masuk('rani@contoh.id');
        $this->getJson('/api/v1/admin/verifications')->assertForbidden();
    }

    public function test_antrean_verifikasi_berisi_yang_menunggu(): void
    {
        $this->masuk('dimas@marketplaceshortvideo.id');

        $data = $this->getJson('/api/v1/admin/verifications')->assertOk()->json('data');

        $this->assertCount(2, $data);
        foreach ($data as $d) {
            $this->assertSame(ProviderProfile::STATUS_MENUNGGU, $d['verificationStatus']);
        }
    }

    public function test_ringkasan_dasbor_admin(): void
    {
        $this->masuk('dimas@marketplaceshortvideo.id');

        $d = $this->getJson('/api/v1/admin/summary')->assertOk()->json('data');

        $this->assertSame(2, $d['pendingVerifications']);
        $this->assertSame(1, $d['openDisputes']);
        $this->assertSame(10, $d['totalUsers']);
        $this->assertArrayHasKey('activeOrders', $d);
    }

    public function test_ringkasan_dasbor_penyedia(): void
    {
        $this->masuk('budi@contoh.id');

        $d = $this->getJson('/api/v1/provider/summary')->assertOk()->json('data');

        $this->assertArrayHasKey('activeOrders', $d);
        $this->assertArrayHasKey('earnings', $d);
        $this->assertArrayHasKey('pendingOffers', $d);
        $this->assertSame(2, $d['pendingOffers'], 'dua penawaran percakapan masih berlaku');
    }

    // ---- bentuk jawaban ----

    public function test_kunci_json_memakai_camelcase(): void
    {
        $this->masuk('rani@contoh.id');

        $d = $this->getJson('/api/v1/orders/C8P4')->assertOk()->json('data');

        foreach (array_keys($d) as $k) {
            $this->assertStringNotContainsString('_', $k, "kunci {$k} memakai snake_case");
        }
    }

    public function test_tidak_ada_id_internal_yang_bocor_di_layanan_publik(): void
    {
        $d = $this->getJson('/api/v1/services')->assertOk()->json('data.0');

        $this->assertArrayNotHasKey('provider_id', $d);
        $this->assertArrayNotHasKey('category_id', $d);
    }

    public function test_galat_404_berbentuk_json(): void
    {
        $this->masuk('rani@contoh.id');

        $res = $this->getJson('/api/v1/orders/TIDAKADA');

        $res->assertNotFound();
        $this->assertStringContainsString('application/json', (string) $res->headers->get('content-type'));
        $this->assertNotEmpty($res->json('message'));
    }
}
