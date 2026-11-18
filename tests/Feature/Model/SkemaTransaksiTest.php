<?php

namespace Tests\Feature\Model;

use App\Models\Delivery;
use App\Models\Payment;
use App\Models\Review;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Kolom yang dibutuhkan gelombang 4 untuk bekerja. Tanpa `last_message_preview`
 * daftar percakapan harus memuat semua pesan hanya untuk menampilkan satu baris
 * cuplikan; tanpa `payment_due_at` penanda terlambat bayar tidak punya dasar.
 */
class SkemaTransaksiTest extends TestCase
{
    use RefreshDatabase;

    public function test_kolom_transaksi_ada(): void
    {
        foreach ([
            ['messages', 'attachment_size'],
            ['conversations', 'last_message_preview'],
            ['orders', 'payment_due_at'],
            ['offers', 'replaced_by_id'],
        ] as [$tabel, $kolom]) {
            $this->assertTrue(
                Schema::hasColumn($tabel, $kolom),
                "kolom {$tabel}.{$kolom} tidak ada"
            );
        }
    }

    public function test_indeks_linimasa_ada(): void
    {
        $indeks = collect(Schema::getIndexes('messages'))
            ->firstWhere('name', 'messages_conversation_id_created_at_index');

        $this->assertNotNull($indeks, 'indeks linimasa tidak ada');
    }

    public function test_factory_transaksi_bisa_dipakai(): void
    {
        $bayar = Payment::factory()->create();
        $kirim = Delivery::factory()->create();
        $ulasan = Review::factory()->create();

        $this->assertNotNull($bayar->order_id);
        $this->assertSame(1, $kirim->version);
        $this->assertGreaterThanOrEqual(1, $ulasan->rating);
    }
}
