<?php

namespace Tests\Feature\Authorization;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

/**
 * Aturan izin adalah tempat bug paling mahal bersembunyi. Semua diuji lewat
 * Gate::forUser supaya yang diperiksa adalah kebijakan, bukan controller.
 */
class PolicyTest extends TestCase
{
    use RefreshDatabase;

    private User $pelanggan;
    private User $penyedia;
    private User $orangLain;
    private User $admin;
    private User $superAdmin;
    private Order $order;
    private Service $layanan;

    protected function setUp(): void
    {
        parent::setUp();

        $this->pelanggan = User::factory()->create(['name' => 'Rani']);
        $this->penyedia = User::factory()->create(['name' => 'Budi']);
        $this->orangLain = User::factory()->create(['name' => 'Asing']);
        $this->admin = User::factory()->admin()->create();
        $this->superAdmin = User::factory()->superAdmin()->create();

        $this->layanan = Service::factory()->create(['provider_id' => $this->penyedia->id]);
        $this->order = Order::factory()->create([
            'customer_id' => $this->pelanggan->id,
            'provider_id' => $this->penyedia->id,
            'service_id' => $this->layanan->id,
        ]);
    }

    private function izin(User $u, string $kemampuan, mixed $objek = null): bool
    {
        return Gate::forUser($u)->allows($kemampuan, $objek);
    }

    // ---- order ----

    public function test_hanya_dua_pihak_dan_admin_boleh_melihat_order(): void
    {
        $this->assertTrue($this->izin($this->pelanggan, 'view', $this->order));
        $this->assertTrue($this->izin($this->penyedia, 'view', $this->order));
        $this->assertTrue($this->izin($this->admin, 'view', $this->order));
        $this->assertTrue($this->izin($this->superAdmin, 'view', $this->order));
        $this->assertFalse($this->izin($this->orangLain, 'view', $this->order));
    }

    public function test_hanya_pelanggan_boleh_membatalkan(): void
    {
        $this->assertTrue($this->izin($this->pelanggan, 'batalkan', $this->order));
        $this->assertFalse($this->izin($this->penyedia, 'batalkan', $this->order));
        $this->assertFalse($this->izin($this->orangLain, 'batalkan', $this->order));
    }

    public function test_order_selesai_tidak_bisa_dibatalkan(): void
    {
        $this->order->update(['status' => Order::SELESAI]);

        $this->assertFalse($this->izin($this->pelanggan, 'batalkan', $this->order->fresh()));
    }

    public function test_hanya_penyedia_boleh_konfirmasi_pembayaran(): void
    {
        $this->order->update(['status' => Order::MENUNGGU_KONFIRMASI]);
        $this->order = $this->order->fresh();

        $this->assertTrue($this->izin($this->penyedia, 'konfirmasiPembayaran', $this->order));
        $this->assertFalse($this->izin($this->pelanggan, 'konfirmasiPembayaran', $this->order));
        $this->assertFalse($this->izin($this->orangLain, 'konfirmasiPembayaran', $this->order));
    }

    public function test_konfirmasi_pembayaran_hanya_pada_status_menunggu_konfirmasi(): void
    {
        $this->order->update(['status' => Order::DIKERJAKAN]);
        $this->assertFalse($this->izin($this->penyedia, 'konfirmasiPembayaran', $this->order->fresh()));

        $this->order->update(['status' => Order::MENUNGGU_KONFIRMASI]);
        $this->assertTrue($this->izin($this->penyedia, 'konfirmasiPembayaran', $this->order->fresh()));
    }

    public function test_hanya_pelanggan_boleh_menyetujui_hasil(): void
    {
        $this->order->update(['status' => Order::MENUNGGU_TINJAUAN]);
        $segar = $this->order->fresh();

        $this->assertTrue($this->izin($this->pelanggan, 'setujuiHasil', $segar));
        $this->assertFalse($this->izin($this->penyedia, 'setujuiHasil', $segar));
    }

    public function test_persetujuan_hanya_pada_status_menunggu_tinjauan(): void
    {
        $this->order->update(['status' => Order::DIKERJAKAN]);
        $this->assertFalse($this->izin($this->pelanggan, 'setujuiHasil', $this->order->fresh()));
    }

    public function test_kedua_pihak_boleh_membuka_sengketa_tapi_hanya_sekali(): void
    {
        $this->order->update(['status' => Order::DIKERJAKAN]);

        // Spec 10.2 o: kedua pihak boleh membuka. Editor yang pelanggannya
        // hilang tidak punya jalan lain selain sengketa.
        $this->assertTrue($this->izin($this->pelanggan, 'bukaSengketa', $this->order->fresh()));
        $this->assertTrue($this->izin($this->penyedia, 'bukaSengketa', $this->order->fresh()));

        Dispute::factory()->create([
            'order_id' => $this->order->id,
            'opened_by' => $this->pelanggan->id,
            'status' => Dispute::TERBUKA,
        ]);

        $this->assertFalse($this->izin($this->pelanggan, 'bukaSengketa', $this->order->fresh()));
    }

    // ---- layanan ----

    public function test_hanya_pemilik_boleh_mengubah_layanan(): void
    {
        $this->assertTrue($this->izin($this->penyedia, 'ubah', $this->layanan));
        $this->assertFalse($this->izin($this->pelanggan, 'ubah', $this->layanan));
        $this->assertFalse($this->izin($this->orangLain, 'ubah', $this->layanan));
    }

    public function test_admin_boleh_mengubah_layanan_untuk_penindakan(): void
    {
        $this->assertTrue($this->izin($this->admin, 'ubah', $this->layanan));
    }

    public function test_tidak_bisa_jual_tanpa_profil_penyedia_terverifikasi(): void
    {
        $this->assertFalse($this->izin($this->penyedia, 'buatLayanan'));
        $this->assertFalse($this->izin($this->pelanggan, 'buatLayanan'));
    }

    public function test_penyedia_terverifikasi_boleh_membuat_layanan(): void
    {
        \App\Models\ProviderProfile::factory()->create([
            'user_id' => $this->penyedia->id,
            'verification_status' => \App\Models\ProviderProfile::STATUS_DISETUJUI,
        ]);

        $this->assertTrue($this->izin($this->penyedia->fresh(), 'buatLayanan'));
    }

    // ---- percakapan ----

    public function test_hanya_dua_pihak_boleh_membaca_percakapan(): void
    {
        $cv = Conversation::factory()->create([
            'customer_id' => $this->pelanggan->id,
            'provider_id' => $this->penyedia->id,
        ]);

        $this->assertTrue($this->izin($this->pelanggan, 'view', $cv));
        $this->assertTrue($this->izin($this->penyedia, 'view', $cv));
        $this->assertFalse($this->izin($this->orangLain, 'view', $cv));
        $this->assertFalse($this->izin($this->admin, 'view', $cv), 'admin tidak mengintip chat tanpa alasan');
    }

    // ---- sengketa ----

    public function test_hanya_admin_boleh_memutus_sengketa(): void
    {
        $sengketa = Dispute::factory()->create([
            'order_id' => $this->order->id,
            'opened_by' => $this->pelanggan->id,
        ]);

        $this->assertTrue($this->izin($this->admin, 'putus', $sengketa));
        $this->assertTrue($this->izin($this->superAdmin, 'putus', $sengketa));
        $this->assertFalse($this->izin($this->pelanggan, 'putus', $sengketa));
        $this->assertFalse($this->izin($this->penyedia, 'putus', $sengketa));
    }

    public function test_sengketa_ditutup_tidak_bisa_diputus_lagi(): void
    {
        $sengketa = Dispute::factory()->ditutup()->create([
            'order_id' => $this->order->id,
            'opened_by' => $this->pelanggan->id,
        ]);

        $this->assertFalse($this->izin($this->admin, 'putus', $sengketa));
    }

    // ---- administrasi ----

    public function test_hanya_admin_boleh_masuk_area_admin(): void
    {
        $this->assertTrue($this->izin($this->admin, 'aksesAdmin'));
        $this->assertTrue($this->izin($this->superAdmin, 'aksesAdmin'));
        $this->assertFalse($this->izin($this->pelanggan, 'aksesAdmin'));
        $this->assertFalse($this->izin($this->penyedia, 'aksesAdmin'));
    }

    public function test_hanya_super_admin_boleh_mengubah_pengaturan(): void
    {
        $this->assertTrue($this->izin($this->superAdmin, 'ubahPengaturan'));
        $this->assertFalse($this->izin($this->admin, 'ubahPengaturan'));
        $this->assertFalse($this->izin($this->pelanggan, 'ubahPengaturan'));
    }

    public function test_hanya_super_admin_boleh_mengubah_peran(): void
    {
        $this->assertTrue($this->izin($this->superAdmin, 'ubahPeran', $this->orangLain));
        $this->assertFalse($this->izin($this->admin, 'ubahPeran', $this->orangLain));
    }

    public function test_super_admin_tidak_bisa_menurunkan_dirinya_sendiri(): void
    {
        $this->assertFalse($this->izin($this->superAdmin, 'ubahPeran', $this->superAdmin));
    }

    public function test_admin_boleh_verifikasi_penyedia_tetapi_bukan_dokumen_sendiri(): void
    {
        $this->assertTrue($this->izin($this->admin, 'verifikasiPenyedia'));
        $this->assertFalse($this->izin($this->penyedia, 'verifikasiPenyedia'));
    }

    public function test_kategori_hanya_diubah_admin(): void
    {
        $kat = Category::factory()->create();

        $this->assertTrue($this->izin($this->admin, 'ubah', $kat));
        $this->assertFalse($this->izin($this->penyedia, 'ubah', $kat));
    }
}
