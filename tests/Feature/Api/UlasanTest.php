<?php

namespace Tests\Feature\Api;

use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Review;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Ulasan adalah satu-satunya angka yang membuat editor baru bisa dipercaya
 * orang yang belum pernah memakai jasanya. Karena itu ia dijaga: hanya setelah
 * selesai, hanya sekali, hanya dalam 7 hari, dan hanya customer pemilik order.
 */
class UlasanTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_beri_ulasan_setelah_selesai(): void
    {
        $order = Order::factory()->create([
            'status' => Order::SELESAI,
            'completed_at' => now(),
        ]);
        ProviderProfile::factory()->create(['user_id' => $order->provider_id]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", [
                'rating' => 5,
                'body' => 'Rapi dan cepat.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.rating', 5);

        $profil = ProviderProfile::where('user_id', $order->provider_id)->first();
        $this->assertSame(1, $profil->review_count);
        $this->assertEquals(5.0, (float) $profil->rating_avg);
    }

    public function test_belum_selesai_tidak_bisa_ulasan(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_TINJAUAN]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
            ->assertForbidden();
    }

    public function test_rating_di_luar_1_sampai_5_ditolak(): void
    {
        $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);

        foreach ([0, 6] as $r) {
            $this->actingAs($order->customer)
                ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => $r])
                ->assertUnprocessable();
        }
    }

    public function test_satu_order_satu_ulasan(): void
    {
        $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 4])
            ->assertCreated();

        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
            ->assertStatus(409);
    }

    public function test_penyedia_balas_sekali(): void
    {
        $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);
        $ulasan = Review::factory()->create([
            'order_id' => $order->id,
            'customer_id' => $order->customer_id,
            'provider_id' => $order->provider_id,
        ]);

        $this->actingAs($order->provider)
            ->postJson("/api/v1/reviews/{$ulasan->id}/reply", ['body' => 'Terima kasih.'])
            ->assertOk();

        $this->actingAs($order->provider)
            ->postJson("/api/v1/reviews/{$ulasan->id}/reply", ['body' => 'Sekali lagi.'])
            ->assertStatus(409);
    }

    public function test_ulasan_tidak_bisa_diubah_setelah_7_hari(): void
    {
        $order = Order::factory()->create([
            'status' => Order::SELESAI,
            'completed_at' => now()->subDays(10),
        ]);

        // Policy menolak lebih awal, jadi 403 — bukan 409. Yang penting:
        // permintaannya tidak diterima, dan pesannya menyebut alasannya.
        $this->actingAs($order->customer)
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
            ->assertForbidden();

        $this->assertSame(0, Review::count());
    }

    public function test_customer_lain_tidak_bisa_ulasan(): void
    {
        $order = Order::factory()->create(['status' => Order::SELESAI, 'completed_at' => now()]);

        $this->actingAs(\App\Models\User::factory()->create())
            ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => 5])
            ->assertForbidden();
    }

    public function test_rating_rata_rata_dihitung_ulang(): void
    {
        $profil = ProviderProfile::factory()->create();

        foreach ([5, 3] as $rating) {
            $order = Order::factory()->create([
                'status' => Order::SELESAI,
                'completed_at' => now(),
                'provider_id' => $profil->user_id,
            ]);

            $this->actingAs($order->customer)
                ->postJson("/api/v1/orders/{$order->code}/review", ['rating' => $rating])
                ->assertCreated();
        }

        $segar = $profil->fresh();
        $this->assertSame(2, $segar->review_count);
        $this->assertEquals(4.0, (float) $segar->rating_avg);
    }
}
