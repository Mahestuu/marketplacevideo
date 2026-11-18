<?php

namespace Tests\Feature\Command;

use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tiga pekerjaan harian yang tidak boleh bergantung pada orang menekan tombol:
 * penawaran yang kedaluwarsa, order yang ditinggalkan customer, dan
 * percakapan yang sudah mati.
 */
class CommandTerjadwalTest extends TestCase
{
    use RefreshDatabase;

    public function test_penawaran_lewat_7_hari_jadi_kedaluwarsa(): void
    {
        $lewat = Offer::factory()->create([
            'status' => Offer::TERKIRIM,
            'expires_at' => now()->subDay(),
        ]);
        $hidup = Offer::factory()->create([
            'status' => Offer::TERKIRIM,
            'expires_at' => now()->addDay(),
        ]);

        $this->artisan('penawaran:kedaluwarsa')->assertExitCode(0);

        $this->assertSame(Offer::KEDALUWARSA, $lewat->fresh()->status);
        $this->assertSame(Offer::TERKIRIM, $hidup->fresh()->status);
    }

    public function test_penawaran_diterima_tidak_disentuh(): void
    {
        $diterima = Offer::factory()->create([
            'status' => Offer::DITERIMA,
            'expires_at' => now()->subDay(),
        ]);

        $this->artisan('penawaran:kedaluwarsa')->assertExitCode(0);

        $this->assertSame(Offer::DITERIMA, $diterima->fresh()->status);
    }

    public function test_order_terlantar_14_hari_selesai_otomatis(): void
    {
        $lama = Order::factory()->create([
            'status' => Order::MENUNGGU_TINJAUAN,
            'updated_at' => now()->subDays(15),
        ]);
        $baru = Order::factory()->create([
            'status' => Order::MENUNGGU_TINJAUAN,
            'updated_at' => now()->subDays(2),
        ]);

        $this->artisan('order:selesaikan-terlantar')->assertExitCode(0);

        $this->assertSame(Order::SELESAI, $lama->fresh()->status);
        $this->assertDatabaseHas('order_events', [
            'order_id' => $lama->id,
            'note' => 'selesai otomatis',
        ]);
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
        Order::factory()->create([
            'conversation_id' => $c->id,
            'status' => Order::DIKERJAKAN,
        ]);

        $this->artisan('percakapan:arsipkan')->assertExitCode(0);

        $this->assertSame(Conversation::AKTIF, $c->fresh()->status);
    }
}
