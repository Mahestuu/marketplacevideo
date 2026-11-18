<?php

namespace Tests\Feature\Api;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\Offer;
use App\Services\LinimasaPercakapan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Thread yang menampilkan pesan dan penawaran dalam dua daftar terpisah
 * memaksa orang menebak urutan percakapan. Satu linimasa, satu kebenaran.
 */
class LinimasaTest extends TestCase
{
    use RefreshDatabase;

    public function test_pesan_dan_penawaran_terurut_naik(): void
    {
        $c = Conversation::factory()->create();
        Message::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinutes(10)]);
        Offer::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinutes(5)]);
        Message::factory()->create(['conversation_id' => $c->id, 'created_at' => now()->subMinute()]);

        $linimasa = app(LinimasaPercakapan::class)->untuk($c);

        $this->assertCount(3, $linimasa);
        $this->assertSame('pesan', $linimasa[0]['jenis']);
        $this->assertSame('penawaran', $linimasa[1]['jenis']);
        $this->assertSame('pesan', $linimasa[2]['jenis']);
    }

    public function test_waktu_sama_tetap_terurut_deterministik(): void
    {
        // `id` hanya unik di dalam tabelnya sendiri, jadi dua baris dari tabel
        // berbeda bisa sama-sama id 1. Yang perlu dijamin: urutan tidak berubah
        // antar pemuatan, bukan id mana yang lebih besar.
        $c = Conversation::factory()->create();
        $waktu = now()->startOfSecond();
        $p1 = Message::factory()->create(['conversation_id' => $c->id, 'created_at' => $waktu]);
        $o1 = Offer::factory()->create(['conversation_id' => $c->id, 'created_at' => $waktu]);
        $p2 = Message::factory()->create(['conversation_id' => $c->id, 'created_at' => $waktu]);

        $satu = app(LinimasaPercakapan::class)->untuk($c);
        $dua = app(LinimasaPercakapan::class)->untuk($c);

        $this->assertCount(3, $satu);

        // Objek Resource selalu baru tiap pemanggilan, jadi yang dibandingkan
        // adalah identitas barisnya, bukan instance-nya.
        $kunci = fn (array $l) => array_map(fn ($i) => $i['jenis'].'-'.$i['id'], $l);

        $this->assertSame($kunci($satu), $kunci($dua), 'urutan berubah antar pemuatan');
    }

    public function test_endpoint_percakapan_memuat_linimasa(): void
    {
        $c = Conversation::factory()->create();
        Message::factory()->count(2)->create(['conversation_id' => $c->id]);

        $this->actingAs($c->customer)
            ->getJson("/api/v1/conversations/{$c->code}")
            ->assertOk()
            ->assertJsonCount(2, 'data.linimasa');
    }

    public function test_percakapan_tanpa_isi_punya_linimasa_kosong(): void
    {
        $c = Conversation::factory()->create();

        $this->actingAs($c->customer)
            ->getJson("/api/v1/conversations/{$c->code}")
            ->assertOk()
            ->assertJsonCount(0, 'data.linimasa');
    }
}
