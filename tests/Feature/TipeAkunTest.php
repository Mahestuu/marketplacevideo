<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pelanggan tidak bisa menjadi pembuat jasa belakangan.
 *
 * Niat akun dicatat saat mendaftar (`users.account_type`). Tanpa gerbang ini,
 * dasbor pelanggan punya tombol "Buka jasa" dan siapa pun bisa mengubah
 * dirinya menjadi editor — termasuk pelanggan yang datang hanya untuk memesan.
 */
class TipeAkunTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Sanctum hanya menyalakan sesi untuk permintaan dari domain stateful.
        // Tanpa Origin, pendaftaran gagal "Session store not set on request".
        config(['sanctum.stateful' => ['localhost:5173', '127.0.0.1:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
    }

    public function test_daftar_tanpa_pilihan_menjadi_pelanggan(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Pelanggan Baru',
            'email' => 'pelanggan@contoh.id',
            'password' => 'rahasia12345',
            'password_confirmation' => 'rahasia12345',
        ])->assertCreated()->assertJsonPath('user.accountType', 'customer');

        $this->assertSame('customer', User::where('email', 'pelanggan@contoh.id')->value('account_type'));
    }

    public function test_daftar_lewat_tab_penyedia_menjadi_pembuat_jasa(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Editor Baru',
            'email' => 'editor@contoh.id',
            'password' => 'rahasia12345',
            'password_confirmation' => 'rahasia12345',
            'accountType' => 'provider',
        ])->assertCreated()->assertJsonPath('user.accountType', 'provider');
    }

    public function test_nilai_tipe_akun_asing_jatuh_ke_pelanggan(): void
    {
        // Hanya dua nilai sah. Apa pun selain `provider` adalah pelanggan —
        // masukan bebas tidak boleh membuka jalan menjadi editor.
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Akun Aneh',
            'email' => 'aneh@contoh.id',
            'password' => 'rahasia12345',
            'password_confirmation' => 'rahasia12345',
            'accountType' => 'admin',
        ])->assertCreated()->assertJsonPath('user.accountType', 'customer');
    }

    public function test_pelanggan_ditolak_saat_membuka_jasa(): void
    {
        $user = User::factory()->create([
            'role' => User::ROLE_USER,
            'account_type' => User::TIPE_CUSTOMER,
        ]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/profile', [
                'displayName' => 'Mantan Pelanggan',
            ])
            ->assertForbidden();

        $this->assertNull($user->fresh()->providerProfile);
    }

    public function test_pembuat_jasa_boleh_membuka_jasa(): void
    {
        $user = User::factory()->create([
            'role' => User::ROLE_USER,
            'account_type' => User::TIPE_PROVIDER,
        ]);

        $this->actingAs($user)
            ->postJson('/api/v1/provider/profile', [
                'displayName' => 'Editor Baru',
            ])
            ->assertCreated();
    }
}
