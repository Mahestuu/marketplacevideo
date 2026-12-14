<?php

namespace Tests\Feature\Database;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederKatalogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
    }

    public function test_semua_penyedia_punya_username(): void
    {
        $this->assertSame(0, ProviderProfile::whereNull('username')->count());
    }

    public function test_semua_layanan_punya_format_sah(): void
    {
        $sah = ['short', 'long', 'keduanya'];
        foreach (Service::all() as $s) {
            $this->assertContains($s->format, $sah);
        }
    }

    public function test_semua_karya_punya_format_dan_sumber(): void
    {
        $this->assertSame(0, PortfolioItem::whereNull('format')->count());
        foreach (PortfolioItem::all() as $k) {
            $this->assertContains($k->format, ['short', 'long']);
            $this->assertSame('tautan', $k->video_source);
        }
    }

    public function test_setiap_editor_terverifikasi_punya_karya(): void
    {
        $tanpaKarya = ProviderProfile::where('verification_status', 'disetujui')
            ->whereDoesntHave('portfolio')
            ->pluck('display_name')
            ->all();

        $this->assertSame([], $tanpaKarya,
            'Editor terverifikasi tanpa karya membuat katalog hanya menampilkan satu orang.');
    }

    public function test_seeder_idempoten(): void
    {
        $sebelum = [ProviderProfile::count(), Service::count(), PortfolioItem::count()];
        $this->seed(DemoSeeder::class);
        $this->assertSame($sebelum, [ProviderProfile::count(), Service::count(), PortfolioItem::count()]);
    }
}
