<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KategoriAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_membuat_kategori_induk(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $r = $this->postJson('/api/v1/admin/categories', ['name' => 'Iklan & Promosi']);
        $r->assertCreated()->assertJsonPath('data.slug', 'iklan-promosi');
        $this->assertNull(Category::first()->parent_id);
    }

    public function test_admin_membuat_anak(): void
    {
        $induk = Category::factory()->create(['parent_id' => null]);
        $this->actingAs(User::factory()->admin()->create());
        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Iklan TikTok', 'parentId' => $induk->id,
        ])->assertCreated()->assertJsonPath('data.parentId', $induk->id);
    }

    public function test_anak_tidak_boleh_punya_anak(): void
    {
        $induk = Category::factory()->create(['parent_id' => null]);
        $anak = Category::factory()->create(['parent_id' => $induk->id]);
        $this->actingAs(User::factory()->admin()->create());
        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Terlalu Dalam', 'parentId' => $anak->id,
        ])->assertStatus(422)->assertJsonValidationErrors('parentId');
    }

    public function test_pengguna_biasa_ditolak(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/v1/admin/categories', ['name' => 'X'])->assertStatus(403);
    }

    public function test_kategori_dengan_layanan_tidak_bisa_dihapus(): void
    {
        $kat = Category::factory()->create();
        Service::factory()->create(['category_id' => $kat->id]);
        $this->actingAs(User::factory()->admin()->create());
        $this->deleteJson("/api/v1/admin/categories/{$kat->id}")->assertStatus(409);
    }

    public function test_kategori_kosong_bisa_dinonaktifkan(): void
    {
        $kat = Category::factory()->create();
        $this->actingAs(User::factory()->admin()->create());
        $this->deleteJson("/api/v1/admin/categories/{$kat->id}")->assertOk();
        $this->assertFalse((bool) $kat->fresh()->is_active);
    }
}
