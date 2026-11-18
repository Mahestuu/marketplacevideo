<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LayananTulisTest extends TestCase
{
    use RefreshDatabase;

    private function editor(): User
    {
        $u = User::factory()->create();
        ProviderProfile::factory()->create([
            'user_id' => $u->id, 'username' => 'budi',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        $this->actingAs($u);

        return $u;
    }

    private function isi(array $ganti = []): array
    {
        return array_merge([
            'title' => 'Iklan TikTok 30 Detik',
            'categoryId' => Category::factory()->create()->id,
            'description' => 'Iklan vertikal untuk produk.',
            'priceFrom' => 200000,
            'deliveryDays' => 3,
            'revisions' => 1,
            'format' => 'short',
        ], $ganti);
    }

    public function test_membuat_layanan_dengan_slug_otomatis(): void
    {
        $this->editor();
        $r = $this->postJson('/api/v1/provider/services', $this->isi());
        $r->assertCreated()->assertJsonPath('data.slug', 'iklan-tiktok-30-detik');
        $this->assertSame('aktif', Service::first()->status);
    }

    public function test_slug_bentrok_dapat_akhiran(): void
    {
        $this->editor();
        $this->postJson('/api/v1/provider/services', $this->isi())->assertCreated();
        $r = $this->postJson('/api/v1/provider/services', $this->isi());
        $r->assertCreated();
        $this->assertNotSame('iklan-tiktok-30-detik', $r->json('data.slug'));
        $this->assertStringStartsWith('iklan-tiktok-30-detik', $r->json('data.slug'));
    }

    public function test_harga_negatif_ditolak(): void
    {
        $this->editor();
        $this->postJson('/api/v1/provider/services', $this->isi(['priceFrom' => -1]))
            ->assertStatus(422)->assertJsonValidationErrors('priceFrom');
    }

    public function test_menonaktifkan_layanan_tidak_menghapus(): void
    {
        $u = $this->editor();
        $s = Service::factory()->create(['provider_id' => $u->id]);
        $this->deleteJson("/api/v1/provider/services/{$s->id}")->assertOk();
        $this->assertSame('disembunyikan', $s->fresh()->status);
    }

    public function test_editor_lain_tidak_bisa_mengubah(): void
    {
        $lain = Service::factory()->create();
        $this->editor();
        $this->putJson("/api/v1/provider/services/{$lain->id}", $this->isi())
            ->assertStatus(403);
    }

    public function test_daftar_layanan_sendiri_termasuk_draft(): void
    {
        $u = $this->editor();
        Service::factory()->create(['provider_id' => $u->id, 'status' => 'draft']);
        $this->getJson('/api/v1/provider/services')->assertOk()->assertJsonCount(1, 'data');
    }
}
