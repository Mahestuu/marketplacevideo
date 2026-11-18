<?php

namespace Tests\Feature\Api;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfilPenyediaTest extends TestCase
{
    use RefreshDatabase;

    private function editor(array $p = []): ProviderProfile
    {
        $u = User::factory()->create(['name' => 'Budi Santoso']);

        return ProviderProfile::factory()->create(array_merge([
            'user_id' => $u->id, 'display_name' => 'Budi Santoso', 'username' => 'budi-santoso',
            'city' => 'Surabaya', 'skills' => ['CapCut'], 'bio' => 'Editor podcast.',
        ], $p));
    }

    public function test_profil_publik_tanpa_auth(): void
    {
        $this->editor();
        $this->getJson('/api/v1/providers/budi-santoso')
            ->assertOk()
            ->assertJsonPath('data.username', 'budi-santoso')
            ->assertJsonPath('data.city', 'Surabaya')
            ->assertJsonPath('data.bio', 'Editor podcast.');
    }

    public function test_profil_tidak_memuat_rekening(): void
    {
        $this->editor(['bank_name' => 'BCA', 'bank_account' => '1234567890']);
        $isi = $this->getJson('/api/v1/providers/budi-santoso')->json('data');
        $this->assertArrayNotHasKey('bankAccount', $isi);
        $this->assertArrayNotHasKey('bankName', $isi);
        $this->assertStringNotContainsString('1234567890', json_encode($isi));
    }

    public function test_username_tidak_ada_404(): void
    {
        $this->getJson('/api/v1/providers/siapa')->assertNotFound();
    }

    public function test_karya_disaring_format(): void
    {
        $p = $this->editor();
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'format' => 'short', 'title' => 'Klip']);
        PortfolioItem::factory()->create(['provider_id' => $p->user_id, 'format' => 'long', 'title' => 'Dokumenter']);

        $short = collect($this->getJson('/api/v1/providers/budi-santoso/portfolio?format=short')->json('data'))
            ->pluck('title')->sort()->values()->all();
        $semua = $this->getJson('/api/v1/providers/budi-santoso/portfolio')->json('data');

        $this->assertSame(['Klip'], $short);
        $this->assertCount(2, $semua);
    }

    public function test_karya_memuat_cover_dan_durasi(): void
    {
        $p = $this->editor();
        PortfolioItem::factory()->create([
            'provider_id' => $p->user_id, 'format' => 'short',
            'duration_seconds' => 45, 'cover_path' => 'sampul/1/a.jpg',
        ]);
        $k = $this->getJson('/api/v1/providers/budi-santoso/portfolio')->json('data.0');
        $this->assertSame(45, $k['durationSeconds']);
        $this->assertNotNull($k['coverUrl']);
    }

    public function test_sengketa_kalah_terbaca(): void
    {
        $this->editor(['disputes_lost' => 2]);
        $this->assertSame(2, $this->getJson('/api/v1/providers/budi-santoso')->json('data.disputesLost'));
    }
}
