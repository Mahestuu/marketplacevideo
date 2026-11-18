<?php

namespace Tests\Feature\Api;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Pembayaran di luar platform: customer transfer, unggah bukti, editor
 * memeriksa mutasi dan menekan konfirmasi. Dua janji yang dijaga di sini:
 * bukti hanya bisa diunggah customer, dan order baru bergerak ke dikerjakan
 * setelah total terkonfirmasi menutup harga.
 */
class BuktiBayarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('privat');
    }

    public function test_customer_unggah_bukti_memindahkan_status(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_PEMBAYARAN,
            'price' => 850000,
        ]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/payments", [
                'amount' => 850000,
                'senderName' => 'Rani Puspita',
                'senderBank' => 'BCA',
                'proof' => UploadedFile::fake()->image('bukti.jpg'),
            ])
            ->assertCreated()
            ->assertJsonPath('status', Order::MENUNGGU_KONFIRMASI);

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'amount' => 850000,
            'sender_bank' => 'BCA',
        ]);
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
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'price' => 850000,
        ]);
        Payment::factory()->create([
            'order_id' => $order->id,
            'amount' => 500000,
            'confirmed_at' => null,
        ]);

        $this->actingAs($order->provider)
            ->postJson("/api/v1/orders/{$order->code}/confirm")
            ->assertOk()
            ->assertJsonPath('data.status', Order::MENUNGGU_KONFIRMASI);

        $this->assertSame(350000, $order->fresh()->sisaTagihan());
    }

    public function test_konfirmasi_penuh_memindahkan_ke_dikerjakan(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'price' => 850000,
            'snapshot' => ['deliveryDays' => 4, 'price' => 850000],
        ]);
        Payment::factory()->create([
            'order_id' => $order->id,
            'amount' => 850000,
            'confirmed_at' => null,
        ]);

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
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'price' => 100000,
        ]);
        Payment::factory()->create(['order_id' => $order->id, 'amount' => 100000]);

        $this->actingAs($order->provider)
            ->postJson("/api/v1/orders/{$order->code}/reject-payment", ['reason' => 'Dana belum masuk'])
            ->assertOk()
            ->assertJsonPath('data.status', Order::MENUNGGU_PEMBAYARAN);
    }

    public function test_lampiran_tidak_bisa_diakses_orang_luar(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI]);
        $bayar = Payment::factory()->create([
            'order_id' => $order->id,
            'proof_path' => 'bukti/x.jpg',
        ]);
        Storage::disk('privat')->put('bukti/x.jpg', 'isi');

        $this->actingAs(User::factory()->create())
            ->get("/api/v1/orders/{$order->code}/payments/{$bayar->id}/proof")
            ->assertForbidden();

        $this->actingAs($order->customer)
            ->get("/api/v1/orders/{$order->code}/payments/{$bayar->id}/proof")
            ->assertOk();
    }

    public function test_unggahan_kedua_menambah_bukan_menimpa(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_PEMBAYARAN,
            'price' => 850000,
        ]);

        $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/payments", [
            'amount' => 500000,
            'proof' => UploadedFile::fake()->image('a.jpg'),
        ])->assertCreated();

        $this->actingAs($order->customer)->postJson("/api/v1/orders/{$order->code}/payments", [
            'amount' => 350000,
            'proof' => UploadedFile::fake()->image('b.jpg'),
        ])->assertCreated();

        $this->assertSame(2, Payment::where('order_id', $order->id)->count());
    }
}
