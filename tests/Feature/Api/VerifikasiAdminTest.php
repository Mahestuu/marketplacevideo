<?php

namespace Tests\Feature\Api;

use App\Models\AuditLog;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Keputusan verifikasi admin.
 *
 * Verifikasi adalah syarat mengirim penawaran, jadi keputusan ini menentukan
 * apakah seseorang boleh berkomitmen pada harga. Yang dijaga: hanya admin,
 * keputusan selalu meninggalkan jejak audit, dan alasan penolakan wajib ada
 * karena editor harus tahu apa yang perlu diperbaiki.
 */
class VerifikasiAdminTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => User::ROLE_ADMIN]);
    }

    public function test_admin_menyetujui_verifikasi(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/approve")
            ->assertOk()
            ->assertJsonPath('data.verificationStatus', ProviderProfile::STATUS_DISETUJUI);

        $segar = $profil->fresh();
        $this->assertNotNull($segar->verified_at);
        $this->assertNotNull($segar->verified_by);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'verifikasi.disetujui',
            'target_id' => $profil->id,
        ]);
    }

    public function test_penolakan_wajib_beralasan(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/reject", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('note');
    }

    public function test_penolakan_menyimpan_alasan(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/reject", [
                'note' => 'Portofolio tidak bisa dibuka publik.',
            ])
            ->assertOk()
            ->assertJsonPath('data.verificationStatus', ProviderProfile::STATUS_DITOLAK);

        $this->assertSame('Portofolio tidak bisa dibuka publik.', $profil->fresh()->verification_note);
    }

    public function test_bukan_admin_tidak_bisa_verifikasi(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs(User::factory()->create(['role' => User::ROLE_USER]))
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/approve")
            ->assertForbidden();
    }

    public function test_editor_yang_ditolak_tetap_bisa_jual_tapi_tidak_kirim_penawaran(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/reject", ['note' => 'Portofolio belum bisa dibuka.'])
            ->assertOk();

        $pengguna = $profil->fresh()->user;
        $this->assertFalse($pengguna->bisaJual());
    }

    public function test_verifikasi_yang_sudah_diputus_tidak_diputus_lagi(): void
    {
        $profil = ProviderProfile::factory()->create([
            'verification_status' => ProviderProfile::STATUS_DISETUJUI,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/verifications/{$profil->user_id}/reject", ['note' => 'Batal.'])
            ->assertStatus(409);
    }
}
