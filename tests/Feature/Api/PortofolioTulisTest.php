<?php

namespace Tests\Feature\Api;

use App\Models\PortfolioItem;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortofolioTulisTest extends TestCase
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

    public function test_menambah_karya(): void
    {
        $this->editor();
        $r = $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'Potong Podcast 5 Klip',
            'videoUrl' => 'https://youtube.com/watch?v=abc',
            'format' => 'long',
            'durationSeconds' => 480,
        ]);
        $r->assertCreated()->assertJsonPath('data.title', 'Potong Podcast 5 Klip');
        $this->assertSame('tautan', PortfolioItem::first()->video_source);
    }

    public function test_tanpa_profil_editor_ditolak(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'X', 'videoUrl' => 'https://a.b', 'format' => 'short',
        ])->assertStatus(403);
    }

    public function test_format_harus_short_atau_long(): void
    {
        $this->editor();
        $this->postJson('/api/v1/provider/portfolio', [
            'title' => 'X', 'videoUrl' => 'https://a.b', 'format' => 'sedang',
        ])->assertStatus(422)->assertJsonValidationErrors('format');
    }

    public function test_editor_lain_tidak_bisa_mengubah(): void
    {
        $lain = PortfolioItem::factory()->create();
        $this->editor();
        $this->putJson("/api/v1/provider/portfolio/{$lain->id}", [
            'title' => 'Dibajak', 'videoUrl' => 'https://a.b', 'format' => 'short',
        ])->assertStatus(403);
    }

    public function test_menghapus_karya_sendiri(): void
    {
        $u = $this->editor();
        $k = PortfolioItem::factory()->create(['provider_id' => $u->id]);
        $this->deleteJson("/api/v1/provider/portfolio/{$k->id}")->assertOk();
        $this->assertNull(PortfolioItem::find($k->id));
    }

    public function test_unggah_sampul_karya(): void
    {
        Storage::fake('public');
        $u = $this->editor();
        $k = PortfolioItem::factory()->create(['provider_id' => $u->id]);

        $this->postJson("/api/v1/provider/portfolio/{$k->id}/cover", [
            'foto' => UploadedFile::fake()->image('sampul.jpg', 1280, 720),
        ])->assertOk();

        $this->assertNotNull($k->fresh()->cover_path);
    }

    public function test_foto_lebih_2mb_ditolak(): void
    {
        Storage::fake('public');
        $this->editor();
        $this->postJson('/api/v1/provider/cover', [
            'foto' => UploadedFile::fake()->image('besar.jpg')->size(3000),
        ])->assertStatus(422)->assertJsonValidationErrors('foto');
    }
}
