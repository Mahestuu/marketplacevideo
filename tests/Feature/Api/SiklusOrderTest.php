<?php

namespace Tests\Feature\Api;

use App\Models\Delivery;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Siklus kerja setelah uang masuk: kirim hasil, setujui, minta revisi, batal.
 * Yang dijaga: revisi dihitung saat customer minta (bukan saat editor kirim),
 * tenggat bergeser agar penanda terlambat tidak kehilangan arti, dan tombol
 * batal hilang begitu bukti transfer diunggah.
 */
class SiklusOrderTest extends TestCase
{
    use RefreshDatabase;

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
        $order = Order::factory()->create([
            'status' => Order::REVISI,
            'revision_limit' => 2,
            'revision_used' => 1,
        ]);
        Delivery::factory()->create(['order_id' => $order->id, 'version' => 1]);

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
        Payment::factory()->create([
            'order_id' => $order->id,
            'proof_path' => 'bukti/x.jpg',
        ]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/cancel")
            ->assertStatus(409);
    }

    public function test_url_bukan_url_ditolak(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);

        $this->actingAs($order->provider)
            ->postJson("/api/v1/orders/{$order->code}/deliveries", ['fileUrl' => 'bukan-url'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('fileUrl');
    }
}
