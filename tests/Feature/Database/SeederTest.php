<?php

namespace Tests\Feature\Database;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Seeder adalah kontrak: layar Gelombang 1 dibangun di atas data ini.
 * Kalau angka berubah, layar berubah. Tes ini menjaga angkanya.
 */
class SeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
    }

    public function test_jumlah_baris_sama_dengan_data_contoh_frontend(): void
    {
        $this->assertSame(10, User::count(), 'users');
        $this->assertSame(6, ProviderProfile::count(), 'provider_profiles');
        $this->assertSame(15, Category::count(), 'categories: 5 induk + 10 anak');
        $this->assertSame(5, Service::count(), 'services');
        $this->assertSame(5, Conversation::count(), 'conversations');
        $this->assertSame(8, Order::count(), 'orders');
        $this->assertSame(2, Dispute::count(), 'disputes');
    }

    public function test_seeder_idempoten(): void
    {
        $sebelum = [User::count(), Order::count(), Service::count(), Category::count()];

        $this->seed(DemoSeeder::class);

        $this->assertSame($sebelum, [User::count(), Order::count(), Service::count(), Category::count()]);
    }

    public function test_tiga_peran_ada(): void
    {
        $this->assertSame(1, User::where('role', User::ROLE_SUPER_ADMIN)->count());
        $this->assertSame(1, User::where('role', User::ROLE_ADMIN)->count());
        $this->assertSame(8, User::where('role', User::ROLE_USER)->count());
    }

    public function test_akun_google_tanpa_sandi_tidak_bisa_login_sandi(): void
    {
        $nadia = User::where('email', 'nadia@contoh.id')->firstOrFail();

        $this->assertNull($nadia->password);
        $this->assertSame(User::STATUS_TERTUNDA, $nadia->status);
    }

    public function test_setiap_status_order_terwakili(): void
    {
        $dipakai = Order::pluck('status')->unique()->values()->all();
        sort($dipakai);

        $harus = [
            Order::MENUNGGU_PEMBAYARAN,
            Order::MENUNGGU_KONFIRMASI,
            Order::DIKERJAKAN,
            Order::MENUNGGU_TINJAUAN,
            Order::REVISI,
            Order::SELESAI,
            Order::DIBATALKAN,
        ];
        sort($harus);

        $this->assertSame($harus, $dipakai);
    }

    public function test_kategori_dua_tingkat(): void
    {
        $this->assertSame(5, Category::whereNull('parent_id')->count());
        $this->assertSame(10, Category::whereNotNull('parent_id')->count());

        $tiktok = Category::where('slug', 'iklan-tiktok')->firstOrFail();
        $this->assertSame('Iklan & Promosi', $tiktok->parent->name);
    }

    public function test_satu_order_satu_penawaran(): void
    {
        foreach (Order::all() as $order) {
            $this->assertNotNull($order->offer_id, "order {$order->code} tanpa penawaran");
            $this->assertSame(1, Order::where('offer_id', $order->offer_id)->count());
        }
    }

    public function test_order_berbayar_punya_event_dan_pembayaran(): void
    {
        foreach (Order::where('amount_paid', '>', 0)->get() as $order) {
            $this->assertGreaterThan(0, $order->events()->count(), "order {$order->code} tanpa event");
            $this->assertGreaterThan(0, $order->payments()->count(), "order {$order->code} tanpa pembayaran");
            $this->assertSame(
                (int) $order->amount_paid,
                (int) $order->payments()->sum('amount'),
                "order {$order->code}: dibayar tidak sama dengan jumlah pembayaran",
            );
        }
    }

    public function test_tenggat_hanya_ada_pada_order_berjalan(): void
    {
        $this->assertNull(Order::where('code', 'A7K2')->firstOrFail()->deadline_at);
        $this->assertNull(Order::where('code', 'G9U1')->firstOrFail()->deadline_at);
        $this->assertNotNull(Order::where('code', 'C8P4')->firstOrFail()->deadline_at);
    }

    public function test_order_terlambat_benar_benar_lewat_tenggat(): void
    {
        $c8p4 = Order::where('code', 'C8P4')->firstOrFail();

        $this->assertTrue($c8p4->terlambat, 'C8P4 seharusnya terlambat');
        $this->assertLessThan(0, $c8p4->sisa_hari);
    }

    public function test_sengketa_terbuka_membekukan_order(): void
    {
        $s1 = Dispute::where('code', 'S1')->firstOrFail();

        $this->assertSame(Dispute::TERBUKA, $s1->status);
        $this->assertSame('C8P4', $s1->order->code);
        $this->assertSame(1, Dispute::terbuka()->count());
    }

    public function test_sengketa_ditutup_punya_keputusan(): void
    {
        $s2 = Dispute::where('code', 'S2')->firstOrFail();

        $this->assertSame(Dispute::DITUTUP, $s2->status);
        $this->assertNotNull($s2->closed_at);
        $this->assertSame(1, $s2->decisions()->count());
        $this->assertTrue($s2->decisions()->first()->is_final);
    }

    public function test_penyedia_menunggu_verifikasi_belum_punya_tanggal_verifikasi(): void
    {
        $ayu = User::where('email', 'ayu@contoh.id')->firstOrFail();
        $profil = $ayu->providerProfile;

        $this->assertSame(ProviderProfile::STATUS_MENUNGGU, $profil->verification_status);
        $this->assertNull($profil->verified_at);
        // Boleh memasang layanan & karya selama belum ditolak — verifikasi
        // adalah syarat menerima order, bukan syarat memasang (Gelombang 3).
        $this->assertTrue($ayu->bisaJual());
    }

    public function test_penyedia_disetujui_bisa_jual(): void
    {
        $budi = User::where('email', 'budi@contoh.id')->firstOrFail();

        $this->assertSame(ProviderProfile::STATUS_DISETUJUI, $budi->providerProfile->verification_status);
        $this->assertTrue($budi->bisaJual());
    }

    public function test_rekening_penyedia_tersamar(): void
    {
        $budi = User::where('email', 'budi@contoh.id')->firstOrFail();
        $samar = $budi->providerProfile->bank_account_masked;

        $this->assertStringContainsString('4821', $samar);
        $this->assertStringNotContainsString('123456', $samar);
    }

    public function test_percakapan_unik_per_pasangan(): void
    {
        $pasangan = Conversation::get()
            ->map(fn ($c) => $c->customer_id.'-'.$c->provider_id)
            ->all();

        $this->assertSame(count($pasangan), count(array_unique($pasangan)));
    }
}
