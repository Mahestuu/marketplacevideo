<?php

namespace Tests\Feature\Database;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Order;
use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Seeder produksi hanya boleh menanam yang bukan data orang: staf, pohon
 * kategori, dan pengaturan sistem. Situs sudah dipakai pendaftar sungguhan —
 * satu editor palsu di katalog berarti satu janji yang tidak bisa ditepati.
 */
class SeederProduksiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_hanya_menanam_staf_tanpa_pengguna_contoh(): void
    {
        $this->assertSame(2, User::count());
        $this->assertSame(0, User::where('email', 'like', '%@contoh.id')->count());

        $this->assertSame(1, User::where('role', User::ROLE_SUPER_ADMIN)->count());
        $this->assertSame(1, User::where('role', User::ROLE_ADMIN)->count());
    }

    public function test_tidak_menanam_profil_layanan_maupun_order(): void
    {
        $this->assertSame(0, ProviderProfile::count());
        $this->assertSame(0, Service::count());
        $this->assertSame(0, PortfolioItem::count());
        $this->assertSame(0, Order::count());
        $this->assertSame(0, Conversation::count());
    }

    public function test_staf_dibuat_tanpa_sandi_tertanam(): void
    {
        foreach (User::all() as $u) {
            $this->assertNull($u->password, "Akun {$u->email} punya sandi tertanam di seeder.");
        }
    }

    public function test_pohon_kategori_dan_pengaturan_tetap_ditanam(): void
    {
        $this->assertSame(15, Category::count());
        $this->assertSame(5, Category::whereNull('parent_id')->count());
        $this->assertSame(10, Category::whereNotNull('parent_id')->count());

        $this->assertSame(6, Setting::count());
        $this->assertSame('7', Setting::where('key', 'penawaran_berlaku_hari')->value('value'));
    }

    public function test_idempoten_dijalankan_dua_kali(): void
    {
        $this->seed();

        $this->assertSame(2, User::count());
        $this->assertSame(15, Category::count());
        $this->assertSame(6, Setting::count());
    }
}
