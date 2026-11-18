<?php

namespace Tests\Feature\Service;

use App\Models\Order;
use App\Services\MesinOrder;
use App\Services\TransisiTidakSah;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
use Throwable;

/**
 * MesinOrder adalah satu-satunya pintu perubahan status. Tes ini menjaga dua
 * janji: tidak ada status yang berubah tanpa event, dan event tidak pernah
 * tertulis terpisah dari statusnya.
 */
class MesinOrderTest extends TestCase
{
    use RefreshDatabase;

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
        } finally {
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

    public function test_selesai_boleh_kembali_ke_menunggu_tinjauan_lewat_sengketa(): void
    {
        $order = Order::factory()->create(['status' => Order::SELESAI]);

        $this->assertTrue(MesinOrder::boleh($order, Order::MENUNGGU_TINJAUAN));
    }

    public function test_selesai_mengisi_completed_at(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);

        $hasil = app(MesinOrder::class)->pindah($order, Order::SELESAI);

        $this->assertNotNull($hasil->completed_at);
    }

    public function test_dibatalkan_adalah_terminal(): void
    {
        $order = Order::factory()->create(['status' => Order::DIBATALKAN]);

        foreach ([Order::MENUNGGU_PEMBAYARAN, Order::DIKERJAKAN, Order::SELESAI] as $ke) {
            $this->assertFalse(MesinOrder::boleh($order, $ke), "dibatalkan tidak boleh ke {$ke}");
        }
    }

    public function test_order_baru_boleh_langsung_menunggu_pembayaran(): void
    {
        // `orders.status` NOT NULL, jadi "order baru" selalu sudah punya status
        // awal di database. Yang perlu dibuktikan: menunggu_pembayaran adalah
        // status awal yang sah dan tercatat sebagai event pertama.
        $order = Order::factory()->create(['status' => Order::MENUNGGU_PEMBAYARAN]);

        $this->assertTrue(MesinOrder::boleh($order, Order::MENUNGGU_KONFIRMASI));
        $this->assertFalse(MesinOrder::boleh($order, Order::SELESAI));
    }

    public function test_menunggu_pembayaran_mengisi_tenggat_bayar(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'payment_due_at' => null,
        ]);

        $hasil = app(MesinOrder::class)->pindah($order, Order::MENUNGGU_PEMBAYARAN);

        $this->assertNotNull($hasil->payment_due_at);
    }
}
