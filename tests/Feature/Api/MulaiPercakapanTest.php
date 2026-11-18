<?php

namespace Tests\Feature\Api;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * "Mulai percakapan" adalah tombol yang ditekan orang yang baru pertama kali
 * tertarik pada seorang editor. Ia harus selalu menghasilkan satu thread yang
 * bisa langsung dipakai, tanpa pernah membuat thread kembar.
 */
class MulaiPercakapanTest extends TestCase
{
    use RefreshDatabase;

    public function test_percakapan_baru_dibuat_dengan_pesan_sistem(): void
    {
        $layanan = Service::factory()->create(['title' => 'Edit TikTok 30 detik']);
        $customer = User::factory()->create();

        $res = $this->actingAs($customer)
            ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
            ->assertCreated()
            ->assertJsonPath('dibuat', true);

        $c = Conversation::firstWhere('code', $res->json('code'));
        $this->assertSame($customer->id, $c->customer_id);
        $this->assertSame($layanan->provider_id, $c->provider_id);
        $this->assertDatabaseHas('messages', [
            'conversation_id' => $c->id,
            'type' => Message::TIPE_SISTEM,
        ]);
        $this->assertStringContainsString('Edit TikTok 30 detik', Message::first()->body);
    }

    public function test_percakapan_lama_tidak_ditambah_pesan_sistem(): void
    {
        $c = Conversation::factory()->create();
        $layanan = Service::factory()->create(['provider_id' => $c->provider_id]);

        $this->actingAs($c->customer)
            ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
            ->assertOk()
            ->assertJsonPath('dibuat', false)
            ->assertJsonPath('code', $c->code);

        $this->assertSame(0, Message::where('conversation_id', $c->id)->count());
    }

    public function test_draft_memuat_judul_layanan_saat_percakapan_sudah_ada(): void
    {
        $c = Conversation::factory()->create();
        $layanan = Service::factory()->create([
            'provider_id' => $c->provider_id,
            'title' => 'Reels 15 detik',
        ]);

        $res = $this->actingAs($c->customer)
            ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);

        $this->assertStringContainsString('Reels 15 detik', $res->json('draft'));
    }

    public function test_tidak_bisa_membuka_percakapan_dengan_diri_sendiri(): void
    {
        $layanan = Service::factory()->create();

        $this->actingAs($layanan->provider)
            ->postJson('/api/v1/conversations', ['serviceId' => $layanan->id])
            ->assertStatus(422);
    }

    public function test_klik_ganda_tidak_membuat_dua_thread(): void
    {
        $c = Conversation::factory()->create();
        $layanan = Service::factory()->create(['provider_id' => $c->provider_id]);

        $this->actingAs($c->customer)->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);
        $this->actingAs($c->customer)->postJson('/api/v1/conversations', ['serviceId' => $layanan->id]);

        $this->assertSame(1, Conversation::where('customer_id', $c->customer_id)
            ->where('provider_id', $c->provider_id)->count());
    }

    public function test_tanpa_layanan_tetap_membuat_percakapan(): void
    {
        $provider = User::factory()->create();
        \App\Models\ProviderProfile::factory()->create(['user_id' => $provider->id]);
        $customer = User::factory()->create();

        $res = $this->actingAs($customer)
            ->postJson('/api/v1/conversations', ['providerId' => $provider->id])
            ->assertCreated();

        $this->assertNotEmpty($res->json('code'));
    }
}
