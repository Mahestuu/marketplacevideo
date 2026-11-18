<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KatalogTest extends TestCase
{
    use RefreshDatabase;

    private function editor(string $nama, string $username, array $profil = []): ProviderProfile
    {
        $u = User::factory()->create(['name' => $nama]);

        return ProviderProfile::factory()->create(array_merge([
            'user_id' => $u->id, 'display_name' => $nama, 'username' => $username,
        ], $profil));
    }

    public function test_kategori_induk_mengirim_anak(): void
    {
        $induk = Category::factory()->create(['slug' => 'iklan-promosi', 'parent_id' => null]);
        Category::factory()->create(['parent_id' => $induk->id, 'slug' => 'iklan-tiktok']);

        $this->getJson('/api/v1/categories/iklan-promosi')
            ->assertOk()
            ->assertJsonPath('data.slug', 'iklan-promosi')
            ->assertJsonCount(1, 'data.children');
    }

    public function test_kategori_tidak_ada_404_tanpa_bocor_kelas(): void
    {
        $r = $this->getJson('/api/v1/categories/entah');
        $r->assertNotFound();
        $this->assertStringNotContainsString('Category', $r->json('message'));
    }

    public function test_daftar_editor_tanpa_auth(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Budi', 'budi');
        Service::factory()->create(['provider_id' => $p->user_id, 'category_id' => $kat->id]);

        $this->getJson('/api/v1/providers?category=editing')
            ->assertOk()
            ->assertJsonPath('data.0.username', 'budi');
    }

    public function test_editor_tanpa_karya_atau_layanan_tidak_muncul(): void
    {
        Category::factory()->create(['slug' => 'editing']);
        $this->editor('Kosong', 'kosong');

        $this->getJson('/api/v1/providers?category=editing')
            ->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_saringan_format_short_menyertakan_keduanya(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $a = $this->editor('A', 'a');
        $b = $this->editor('B', 'b');
        $c = $this->editor('C', 'c');
        Service::factory()->create(['provider_id' => $a->user_id, 'category_id' => $kat->id, 'format' => 'short']);
        Service::factory()->create(['provider_id' => $b->user_id, 'category_id' => $kat->id, 'format' => 'keduanya']);
        Service::factory()->create(['provider_id' => $c->user_id, 'category_id' => $kat->id, 'format' => 'long']);

        $nama = collect($this->getJson('/api/v1/providers?category=editing&format=short')->json('data'))
            ->pluck('username')->sort()->values()->all();

        $this->assertSame(['a', 'b'], $nama);
    }

    public function test_kartu_memuat_bidang_yang_dibutuhkan(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Budi Santoso', 'budi-santoso', [
            'city' => 'Surabaya', 'skills' => ['CapCut'],
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        Service::factory()->create([
            'provider_id' => $p->user_id, 'category_id' => $kat->id, 'price_from' => 150000,
        ]);

        $kartu = $this->getJson('/api/v1/providers?category=editing')->json('data.0');
        $this->assertSame('budi-santoso', $kartu['username']);
        $this->assertSame('Surabaya', $kartu['city']);
        $this->assertSame(['CapCut'], $kartu['skills']);
        $this->assertSame(150000, $kartu['hargaMulai']);
        $this->assertNull($kartu['coverUrl']);
        // Belum terverifikasi tetap tampil, dengan lencana abu-abu.
        $this->assertFalse($kartu['terverifikasi']);
    }

    public function test_editor_terverifikasi_ditandai(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Ayu', 'ayu', [
            'verification_status' => ProviderProfile::STATUS_DISETUJUI,
        ]);
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'category_id' => $kat->id]);

        $this->assertTrue(
            $this->getJson('/api/v1/providers?category=editing')->json('data.0.terverifikasi')
        );
    }

    public function test_editor_baru_tanpa_rating_ditandai_baru(): void
    {
        $kat = Category::factory()->create(['slug' => 'editing']);
        $p = $this->editor('Baru', 'baru');
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'category_id' => $kat->id]);

        $kartu = $this->getJson('/api/v1/providers?category=editing')->json('data.0');
        $this->assertTrue($kartu['baru']);
        $this->assertSame(0, $kartu['reviewCount']);
    }

    public function test_kategori_kosong_mengembalikan_daftar_kosong_bukan_galat(): void
    {
        Category::factory()->create(['slug' => 'sepi']);
        $this->getJson('/api/v1/providers?category=sepi')
            ->assertOk()->assertJsonCount(0, 'data');
    }
}
