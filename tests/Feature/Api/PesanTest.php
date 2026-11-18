<?php

namespace Tests\Feature\Api;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Mengirim pesan adalah satu-satunya jalur yang dipakai setiap pengguna situs
 * ini, di setiap sesi. Ia harus bekerja untuk dua pihak, menolak orang luar,
 * dan tidak pernah membuat percakapan yang diarsipkan jadi buntu.
 */
class PesanTest extends TestCase
{
    use RefreshDatabase;

    public function test_pihak_percakapan_bisa_kirim_pesan(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'Halo, masih tersedia?'])
            ->assertCreated()
            ->assertJsonPath('data.body', 'Halo, masih tersedia?');

        $segar = $c->fresh();
        $this->assertNotNull($segar->last_message_at);
        $this->assertSame('Halo, masih tersedia?', $segar->last_message_preview);
    }

    public function test_orang_luar_tidak_bisa_kirim(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs(User::factory()->create())
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'halo'])
            ->assertForbidden();
    }

    public function test_pesan_kosong_ditolak(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => '   '])
            ->assertUnprocessable();
    }

    public function test_pesan_lebih_2000_karakter_ditolak(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => str_repeat('a', 2001)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('body');
    }

    public function test_percakapan_diarsipkan_kembali_aktif_saat_ada_pesan(): void
    {
        $c = Conversation::factory()->create(['status' => Conversation::DITUTUP]);

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => 'halo lagi'])
            ->assertCreated();

        $this->assertSame(Conversation::AKTIF, $c->fresh()->status);
    }

    public function test_tandai_dibaca_hanya_pesan_pihak_lain(): void
    {
        $c = Conversation::factory()->create();
        Message::factory()->count(3)->create([
            'conversation_id' => $c->id,
            'sender_id' => $c->provider_id,
            'read_at' => null,
        ]);
        Message::factory()->create([
            'conversation_id' => $c->id,
            'sender_id' => $c->customer_id,
            'read_at' => null,
        ]);

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/read")
            ->assertOk()
            ->assertJsonPath('dibaca', 3);

        // Pesan milik sendiri tidak ikut ditandai.
        $this->assertSame(1, Message::whereNull('read_at')->count());
    }

    public function test_cuplikan_dipotong_160_karakter(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/messages", ['body' => str_repeat('x', 1800)])
            ->assertCreated();

        $this->assertSame(160, mb_strlen($c->fresh()->last_message_preview));
    }
}
