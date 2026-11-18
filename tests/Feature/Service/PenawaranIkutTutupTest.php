<?php

namespace Tests\Feature\Service;

use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use App\Services\MesinOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Penawaran terbuka di percakapan yang transaksinya sudah tuntas adalah pintu
 * belakang: tombol "Terima" masih hidup di thread yang ordernya sudah selesai,
 * dan satu klik membentuk order kedua dari kesepakatan yang sama.
 */
class PenawaranIkutTutupTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_selesai_menutup_penawaran_terbuka(): void
    {
        $percakapan = Conversation::factory()->create();
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_TINJAUAN,
            'conversation_id' => $percakapan->id,
        ]);
        $terbuka = Offer::factory()->create([
            'conversation_id' => $percakapan->id,
            'status' => Offer::TERKIRIM,
        ]);

        app(MesinOrder::class)->pindah($order, Order::SELESAI, $order->customer, 'selesai');

        $this->assertSame(Offer::DITUTUP, $terbuka->fresh()->status);
    }

    public function test_order_batal_juga_menutup(): void
    {
        $percakapan = Conversation::factory()->create();
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_PEMBAYARAN,
            'conversation_id' => $percakapan->id,
        ]);
        $terbuka = Offer::factory()->create([
            'conversation_id' => $percakapan->id,
            'status' => Offer::TERKIRIM,
        ]);

        app(MesinOrder::class)->pindah($order, Order::DIBATALKAN, $order->customer, 'batal');

        $this->assertSame(Offer::DITUTUP, $terbuka->fresh()->status);
    }

    public function test_penawaran_di_percakapan_lain_tidak_disentuh(): void
    {
        $sini = Conversation::factory()->create();
        $sana = Conversation::factory()->create();

        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_TINJAUAN,
            'conversation_id' => $sini->id,
        ]);
        $lain = Offer::factory()->create([
            'conversation_id' => $sana->id,
            'status' => Offer::TERKIRIM,
        ]);

        app(MesinOrder::class)->pindah($order, Order::SELESAI, $order->customer, 'selesai');

        $this->assertSame(Offer::TERKIRIM, $lain->fresh()->status);
    }
}
