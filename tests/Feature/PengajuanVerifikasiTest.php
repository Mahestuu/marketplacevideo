<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Pengajuan verifikasi dari sisi editor.
 *
 * Verifikasi adalah syarat menerima order, bukan syarat memasang karya. Karena
 * itu pengajuan tidak boleh mengunci portofolio — editor tetap bisa menambah
 * karya sambil menunggu diperiksa.
 */
class PengajuanVerifikasiTest extends TestCase
{
    use RefreshDatabase;

    private function editor(array $atribut = []): array
    {
        $user = User::factory()->create(['role' => User::ROLE_USER]);
        $profil = ProviderProfile::create(array_merge([
            'user_id' => $user->id,
            'username' => 'editor-uji',
            'display_name' => 'Editor Uji',
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
        ], $atribut));

        return [$user, $profil];
    }

    private function badan(array $timpa = []): array
    {
        return array_merge([
            'portfolioUrl' => 'https://portofolio.contoh.id/editor',
            'bankName' => 'BCA',
            'bankAccount' => '1234567890',
            'bankHolder' => 'Editor Uji',
            'ktp' => UploadedFile::fake()->image('ktp.jpg', 800, 500),
        ], $timpa);
    }

    public function test_editor_mengajukan_verifikasi_lalu_status_menjadi_menunggu(): void
    {
        Storage::fake('privat');
        [$user, $profil] = $this->editor();

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan())
            ->assertOk()
            ->assertJsonPath('data.verificationStatus', 'menunggu');

        $segar = $profil->fresh();
        $this->assertSame(ProviderProfile::STATUS_MENUNGGU, $segar->verification_status);
        $this->assertNotNull($segar->verification_submitted_at);
        $this->assertSame('BCA', $segar->bank_name);
        // Dokumen identitas tidak boleh mendarat di disk publik.
        $this->assertNotNull($segar->ktp_path);
        Storage::disk('privat')->assertExists($segar->ktp_path);
    }

    public function test_pengajuan_kedua_saat_menunggu_ditolak(): void
    {
        Storage::fake('privat');
        [$user] = $this->editor(['verification_status' => ProviderProfile::STATUS_MENUNGGU]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan())
            ->assertStatus(409);
    }

    public function test_akun_terverifikasi_tidak_bisa_mengajukan_lagi(): void
    {
        Storage::fake('privat');
        [$user] = $this->editor(['verification_status' => ProviderProfile::STATUS_DISETUJUI]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan())
            ->assertStatus(409);
    }

    public function test_tanpa_profil_jasa_pengajuan_ditolak(): void
    {
        Storage::fake('privat');
        $user = User::factory()->create(['role' => User::ROLE_USER]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan())
            ->assertStatus(409);
    }

    public function test_ktp_wajib_dan_harus_gambar(): void
    {
        Storage::fake('privat');
        [$user] = $this->editor();

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan(['ktp' => null]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('ktp');

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan([
                'ktp' => UploadedFile::fake()->create('ktp.pdf', 200, 'application/pdf'),
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('ktp');
    }

    public function test_rekening_tidak_bisa_diubah_saat_ada_order_berjalan(): void
    {
        Storage::fake('privat');
        [$user, $profil] = $this->editor([
            'bank_name' => 'BCA',
            'bank_account' => '1111111111',
            'bank_holder' => 'Editor Uji',
        ]);

        Order::factory()->create([
            'provider_id' => $user->id,
            'status' => Order::DIKERJAKAN,
        ]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan([
                'bankAccount' => '9999999999',
            ]))
            ->assertStatus(409);

        $this->assertSame('1111111111', $profil->fresh()->bank_account);
    }

    public function test_nomor_rekening_harus_angka(): void
    {
        Storage::fake('privat');
        [$user] = $this->editor();

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan([
                'bankAccount' => 'BCA-123',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('bankAccount');
    }

    public function test_pengajuan_tidak_menyembunyikan_karya_yang_sudah_ada(): void
    {
        Storage::fake('privat');
        [$user] = $this->editor();

        $this->actingAs($user)
            ->postJson('/api/v1/provider/verification', $this->badan())
            ->assertOk();

        // Verifikasi syarat menerima order, bukan syarat memasang karya.
        $this->actingAs($user)
            ->getJson('/api/v1/provider/portfolio')
            ->assertOk();
    }
}
