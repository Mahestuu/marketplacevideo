<?php

namespace Tests\Feature\Model;

use App\Models\Category;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SkemaKatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_provider_profile_punya_username_dan_cover(): void
    {
        $p = ProviderProfile::factory()->create(['username' => 'budi-edit']);
        $this->assertSame('budi-edit', $p->fresh()->username);
        $this->assertNull($p->fresh()->cover_path);
    }

    public function test_username_unik(): void
    {
        ProviderProfile::factory()->create(['username' => 'sama']);
        $this->expectException(\Illuminate\Database\QueryException::class);
        ProviderProfile::factory()->create(['username' => 'sama']);
    }

    public function test_service_punya_format_dan_scope(): void
    {
        Service::factory()->create(['format' => 'short']);
        Service::factory()->create(['format' => 'long']);
        $this->assertSame(1, Service::format('short')->count());
        $this->assertSame(2, Service::format(null)->count());
    }

    public function test_portfolio_punya_format_durasi_dan_sumber(): void
    {
        $k = PortfolioItem::factory()->create([
            'format' => 'short', 'duration_seconds' => 45, 'video_source' => 'tautan',
        ]);
        $k->refresh();
        $this->assertSame('short', $k->format);
        $this->assertSame(45, $k->duration_seconds);
        $this->assertSame('tautan', $k->video_source);
    }

    public function test_status_belum_diajukan_ada(): void
    {
        $this->assertSame('belum_diajukan', ProviderProfile::STATUS_BELUM_DIAJUKAN);
    }

    public function test_scope_tampil_hanya_yang_punya_layanan_atau_karya(): void
    {
        $kosong = ProviderProfile::factory()->create();
        $punyaKarya = ProviderProfile::factory()->create();
        PortfolioItem::factory()->create(['provider_id' => $punyaKarya->user_id]);

        $id = ProviderProfile::tampil()->pluck('id')->all();
        $this->assertNotContains($kosong->id, $id);
        $this->assertContains($punyaKarya->id, $id);
    }

    public function test_scope_induk_hanya_parent_null(): void
    {
        $induk = Category::factory()->create(['parent_id' => null]);
        $anak = Category::factory()->create(['parent_id' => $induk->id]);
        $this->assertSame(1, Category::induk()->count());
        $this->assertNotContains($anak->id, Category::induk()->pluck('id')->all());
    }
}
