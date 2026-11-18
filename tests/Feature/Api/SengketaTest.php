<?php

namespace Tests\Feature\Api;

use App\Models\AuditLog;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Sengketa.
 *
 * Dua janji: membuka sengketa membekukan order — bukan percakapan — supaya
 * tidak ada yang bisa menyelesaikan transaksi di belakang sengketa yang sedang
 * berjalan; dan keputusan admin selalu menyebut pihak yang menang beserta
 * alasannya, karena keputusan tanpa alasan tidak bisa diperiksa ulang.
 */
class SengketaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('privat');
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => User::ROLE_ADMIN]);
    }

    public function test_customer_membuka_sengketa_dan_order_dibekukan(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Hasilnya tidak sesuai brief yang disepakati.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', Dispute::TERBUKA);

        // Sengketa tidak menciptakan status order baru — ia membekukan yang ada.
        // Status tetap `dikerjakan`, tapi tidak ada transisi yang diizinkan
        // sampai admin memutuskan (spec 10.2 n).
        $segar = $order->fresh();
        $this->assertSame(Order::DIKERJAKAN, $segar->status);
        $this->assertTrue($segar->dibekukan());

        $this->assertDatabaseHas('disputes', [
            'order_id' => $order->id,
            'opened_by' => $order->customer_id,
        ]);
    }

    public function test_order_yang_dibekukan_menolak_transisi(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/disputes", [
            'category' => 'hasil_tidak_sesuai',
            'body' => 'Saya bekukan dulu supaya tidak ada yang bergerak.',
        ])->assertCreated();

        // Editor tidak bisa menyelesaikan order di belakang sengketa berjalan.
        // Yang kembali penolakan izin, bukan galat transisi — Policy memeriksa
        // pembekuan lebih dulu supaya pesannya bisa dibaca manusia.
        $this->actingAs($order->provider)
            ->postJson("/api/v1/orders/{$order->code}/deliveries", ['fileUrl' => 'https://x.test/a'])
            ->assertForbidden();
    }

    public function test_sengketa_wajib_berkategori_sah(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'kategori_karangan',
                'body' => 'Ada masalah.',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('category');
    }

    public function test_orang_luar_tidak_bisa_membuka_sengketa(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs(User::factory()->create())
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Bukan urusan saya sebenarnya.',
            ])
            ->assertForbidden();
    }

    public function test_order_selesai_hanya_bisa_disengketakan_7_hari(): void
    {
        $lewat = Order::factory()->create([
            'status' => Order::SELESAI,
            'completed_at' => now()->subDays(10),
        ]);

        $this->actingAs($lewat->customer)
            ->postJson("/api/v1/orders/{$lewat->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Terlambat mengajukan karena baru sadar sekarang.',
            ])
            ->assertForbidden();

        $masih = Order::factory()->create([
            'status' => Order::SELESAI,
            'completed_at' => now()->subDays(3),
        ]);

        $this->actingAs($masih->customer)
            ->postJson("/api/v1/orders/{$masih->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Masih dalam batas tujuh hari sejak order selesai.',
            ])
            ->assertCreated();
    }

    public function test_satu_order_satu_sengketa_terbuka(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Hasil kerja tidak sesuai brief yang disepakati bersama.',
            ])
            ->assertCreated();

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'tidak_dikerjakan',
                'body' => 'Saya ajukan lagi karena yang pertama belum ditanggapi.',
            ])
            ->assertStatus(409);
    }

    public function test_bukti_sengketa_hanya_untuk_pihak_dan_admin(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/disputes", [
                'category' => 'hasil_tidak_sesuai',
                'body' => 'Bukti terlampir, silakan diperiksa oleh admin.',
                'attachments' => [UploadedFile::fake()->image('bukti.png')],
            ])
            ->assertCreated();

        $sengketa = Dispute::where('order_id', $order->id)->first();
        $this->assertSame(1, $sengketa->attachments()->count());

        $this->actingAs(User::factory()->create())
            ->getJson("/api/v1/disputes/{$sengketa->code}")
            ->assertForbidden();

        $this->actingAs($this->admin())
            ->getJson("/api/v1/disputes/{$sengketa->code}")
            ->assertOk();
    }

    public function test_admin_memenangkan_pelanggan(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);
        $sengketa = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->customer_id,
            'status' => Dispute::DIPERIKSA,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/disputes/{$sengketa->code}/decide", [
                'decision' => 'pelanggan',
                'note' => 'Hasil tidak sesuai penawaran; editor tidak menanggapi.',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', Dispute::DITUTUP);

        $this->assertSame(Order::DIBATALKAN, $order->fresh()->status);
        $this->assertDatabaseHas('audit_logs', ['action' => 'sengketa.diputuskan']);
    }

    public function test_admin_memenangkan_editor_dan_order_selesai(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);
        $sengketa = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->customer_id,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/disputes/{$sengketa->code}/decide", [
                'decision' => 'penyedia',
                'note' => 'Hasil sesuai penawaran; bukti penyerahan lengkap.',
            ])
            ->assertOk();

        $this->assertSame(Order::SELESAI, $order->fresh()->status);
    }

    public function test_keputusan_wajib_beralasan_dan_tidak_bisa_dua_kali(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);
        $sengketa = Dispute::factory()->create(['order_id' => $order->id]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/disputes/{$sengketa->code}/decide", ['decision' => 'pelanggan'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('note');

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/disputes/{$sengketa->code}/decide", [
                'decision' => 'pelanggan',
                'note' => 'Bukti tidak mendukung editor.',
            ])
            ->assertOk();

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/disputes/{$sengketa->code}/decide", [
                'decision' => 'penyedia',
                'note' => 'Berubah pikiran.',
            ])
            ->assertStatus(409);
    }

    public function test_pihak_bisa_membalas_sengketa(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);
        $sengketa = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->customer_id,
        ]);

        $this->actingAs($order->provider)
            ->postJson("/api/v1/disputes/{$sengketa->code}/reply", [
                'body' => 'Saya sudah mengirim revisi dua kali.',
            ])
            ->assertCreated();

        $this->assertSame(1, $sengketa->decisions()->where('decision', 'tanggapan')->count());
    }
}
