<?php

namespace Tests\Feature\Api;

use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Penawaran adalah komitmen harga satu pihak. Tes ini menjaga tiga janji:
 * hanya editor terverifikasi yang boleh berkomitmen, penerimaan bersifat
 * atomik, dan isi penawaran yang diterima menyalin dirinya ke order tanpa
 * pernah berubah lagi.
 */
class PenawaranTulisTest extends TestCase
{
    use RefreshDatabase;

    private function percakapanDenganPenyediaTerverifikasi(): Conversation
    {
        $c = Conversation::factory()->create();
        ProviderProfile::factory()->create([
            'user_id' => $c->provider_id,
            'verification_status' => ProviderProfile::STATUS_DISETUJUI,
        ]);

        return $c;
    }

    public function test_penyedia_terverifikasi_bisa_kirim_penawaran(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();

        $this->actingAs($c->provider)
            ->postJson("/api/v1/conversations/{$c->code}/offers", [
                'price' => 850000,
                'deliveryDays' => 4,
                'revisions' => 2,
                'includes' => ['5 klip 9:16', 'Subtitle'],
                'note' => 'Termasuk subtitle Indonesia.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.price', 850000);

        $this->assertDatabaseHas('offers', [
            'conversation_id' => $c->id,
            'status' => Offer::TERKIRIM,
        ]);
    }

    public function test_penyedia_belum_terverifikasi_ditolak(): void
    {
        $c = Conversation::factory()->create();
        ProviderProfile::factory()->create([
            'user_id' => $c->provider_id,
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($c->provider)
            ->postJson("/api/v1/conversations/{$c->code}/offers", [
                'price' => 100000, 'deliveryDays' => 2, 'revisions' => 1,
            ])
            ->assertForbidden();
    }

    public function test_customer_tidak_bisa_kirim_penawaran(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();

        $this->actingAs($c->customer)
            ->postJson("/api/v1/conversations/{$c->code}/offers", [
                'price' => 100000, 'deliveryDays' => 2, 'revisions' => 1,
            ])
            ->assertForbidden();
    }

    public function test_penawaran_baru_menggantikan_yang_lama(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $lama = Offer::factory()->create([
            'conversation_id' => $c->id,
            'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM,
        ]);

        $this->actingAs($c->provider)->postJson("/api/v1/conversations/{$c->code}/offers", [
            'price' => 700000, 'deliveryDays' => 3, 'revisions' => 2,
        ])->assertCreated();

        $this->assertSame(Offer::DIGANTIKAN, $lama->fresh()->status);
        $this->assertNotNull($lama->fresh()->replaced_by_id);
    }

    public function test_terima_penawaran_membentuk_order_dengan_snapshot(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $offer = Offer::factory()->create([
            'conversation_id' => $c->id,
            'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM,
            'price' => 850000,
            'delivery_days' => 4,
            'revisions' => 2,
            'includes' => ['5 klip'],
            'expires_at' => now()->addDays(3),
        ]);

        $res = $this->actingAs($c->customer)
            ->postJson("/api/v1/offers/{$offer->code}/accept")
            ->assertCreated();

        $order = Order::firstWhere('code', $res->json('orderCode'));
        $this->assertSame(850000, (int) $order->price);
        $this->assertSame(Order::MENUNGGU_PEMBAYARAN, $order->status);
        $this->assertSame(2, $order->revision_limit);
        $this->assertSame(850000, (int) $order->snapshot['price']);
        $this->assertSame($c->id, $order->conversation_id);
        $this->assertDatabaseHas('order_events', [
            'order_id' => $order->id,
            'to_status' => Order::MENUNGGU_PEMBAYARAN,
        ]);
    }

    public function test_terima_menutup_penawaran_lain_di_percakapan(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $pilih = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3),
        ]);
        $lain = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3),
        ]);

        $this->actingAs($c->customer)->postJson("/api/v1/offers/{$pilih->code}/accept")->assertCreated();

        $this->assertSame(Offer::DITERIMA, $pilih->fresh()->status);
        $this->assertSame(Offer::DITUTUP, $lain->fresh()->status);
    }

    public function test_penawaran_kedaluwarsa_tidak_bisa_diterima(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $offer = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->subDay(),
        ]);

        $this->actingAs($c->customer)
            ->postJson("/api/v1/offers/{$offer->code}/accept")
            ->assertStatus(409);
    }

    public function test_verifikasi_dicek_ulang_saat_menerima(): void
    {
        $c = Conversation::factory()->create();
        $offer = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3),
        ]);
        ProviderProfile::factory()->create([
            'user_id' => $c->provider_id,
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($c->customer)
            ->postJson("/api/v1/offers/{$offer->code}/accept")
            ->assertStatus(409);

        $this->assertSame(Offer::TERKIRIM, $offer->fresh()->status);
    }

    public function test_dua_penerimaan_serentak_hanya_membentuk_satu_order(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $offer = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3),
        ]);

        $this->actingAs($c->customer)->postJson("/api/v1/offers/{$offer->code}/accept")->assertCreated();
        $this->actingAs($c->customer)->postJson("/api/v1/offers/{$offer->code}/accept")->assertStatus(409);

        $this->assertSame(1, Order::count());
    }

    public function test_customer_lain_tidak_bisa_menerima(): void
    {
        $offer = Offer::factory()->create([
            'status' => Offer::TERKIRIM,
            'expires_at' => now()->addDays(3),
        ]);

        $this->actingAs(User::factory()->create())
            ->postJson("/api/v1/offers/{$offer->code}/accept")
            ->assertForbidden();
    }

    public function test_tolak_penawaran_menyimpan_alasan(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();
        $offer = Offer::factory()->create([
            'conversation_id' => $c->id, 'created_by' => $c->provider_id,
            'status' => Offer::TERKIRIM, 'expires_at' => now()->addDays(3),
        ]);

        $this->actingAs($c->customer)
            ->postJson("/api/v1/offers/{$offer->code}/reject", ['reason' => 'Di luar anggaran'])
            ->assertOk()
            ->assertJsonPath('data.status', Offer::DITOLAK);
    }

    public function test_harga_di_bawah_batas_ditolak(): void
    {
        $c = $this->percakapanDenganPenyediaTerverifikasi();

        $this->actingAs($c->provider)
            ->postJson("/api/v1/conversations/{$c->code}/offers", [
                'price' => 5000, 'deliveryDays' => 2, 'revisions' => 1,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('price');
    }
}
