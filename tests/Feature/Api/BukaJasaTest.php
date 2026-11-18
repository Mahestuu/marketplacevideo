<?php

namespace Tests\Feature\Api;

use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BukaJasaTest extends TestCase
{
    use RefreshDatabase;

    private function masuk(): User
    {
        // Buka jasa hanya untuk akun yang mendaftar sebagai pembuat jasa.
        $u = User::factory()->create(['account_type' => User::TIPE_PROVIDER]);
        $this->actingAs($u);

        return $u;
    }

    public function test_membuka_jasa_membuat_profil_dengan_username(): void
    {
        $u = $this->masuk();
        $r = $this->postJson('/api/v1/provider/profile', [
            'displayName' => 'Budi Santoso',
            'bio' => 'Editor klip podcast empat tahun.',
            'city' => 'Surabaya',
            'skills' => ['Premiere Pro', 'CapCut'],
        ]);

        $r->assertCreated()->assertJsonPath('data.username', 'budi-santoso');
        $this->assertSame('belum_diajukan', $u->fresh()->providerProfile->verification_status);
    }

    public function test_membuka_jasa_dua_kali_ditolak(): void
    {
        $this->masuk();
        $isi = ['displayName' => 'Budi', 'city' => 'Surabaya'];
        $this->postJson('/api/v1/provider/profile', $isi)->assertCreated();
        $this->postJson('/api/v1/provider/profile', $isi)->assertStatus(409);
    }

    public function test_tamu_tidak_bisa_membuka_jasa(): void
    {
        $this->postJson('/api/v1/provider/profile', ['displayName' => 'X'])->assertStatus(401);
    }

    public function test_nama_wajib_diisi(): void
    {
        $this->masuk();
        $this->postJson('/api/v1/provider/profile', ['displayName' => ''])
            ->assertStatus(422)->assertJsonValidationErrors('displayName');
    }

    public function test_username_bentrok_dapat_akhiran(): void
    {
        ProviderProfile::factory()->create(['username' => 'budi-santoso']);
        $this->masuk();
        $r = $this->postJson('/api/v1/provider/profile', ['displayName' => 'Budi Santoso']);
        $r->assertCreated();
        $this->assertNotSame('budi-santoso', $r->json('data.username'));
        $this->assertStringStartsWith('budi-santoso', $r->json('data.username'));
    }

    public function test_editor_belum_diajukan_boleh_membuat_layanan(): void
    {
        $u = $this->masuk();
        $u->providerProfile()->create([
            'display_name' => 'Budi', 'username' => 'budi',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ]);
        $this->assertTrue($u->fresh()->can('buatLayanan'));
    }
}
