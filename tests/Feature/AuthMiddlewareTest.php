<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    public function test_tamu_membuka_dashboard_dialihkan_ke_masuk(): void
    {
        $response = $this->get('/dashboard');

        $response->assertRedirect('/masuk');
    }

    public function test_tamu_membuka_penyedia_dashboard_dialihkan_ke_masuk(): void
    {
        $response = $this->get('/penyedia/dashboard');

        $response->assertRedirect('/masuk');
    }

    public function test_tamu_membuka_admin_dialihkan_ke_masuk(): void
    {
        $response = $this->get('/admin');

        $response->assertRedirect('/masuk');
    }

    public function test_pengguna_masuk_bisa_membuka_dashboard(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
    }

    public function test_logout_api_mengakhiri_sesi_dan_tamu_tidak_bisa_ke_dashboard(): void
    {
        $user = User::factory()->create();

        // Masuk
        $this->actingAs($user);
        $this->assertAuthenticated();

        // Keluar via API
        $logoutResponse = $this->postJson('/api/v1/auth/logout');
        $logoutResponse->assertOk();
        $this->assertGuest();

        // Coba buka /dashboard setelah logout -> dialihkan ke /masuk
        $dashboardResponse = $this->get('/dashboard');
        $dashboardResponse->assertRedirect('/masuk');
    }

    public function test_logout_api_idempoten_untuk_tamu(): void
    {
        $response = $this->postJson('/api/v1/auth/logout');

        $response->assertOk();
        $this->assertGuest();
    }

    public function test_logout_web_mengakhiri_sesi_dan_mengalihkan_ke_masuk(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user);
        $this->assertAuthenticated();

        $response = $this->get('/logout');
        $response->assertRedirect('/masuk');
        $this->assertGuest();
    }

    /** Profil editor adalah halaman publik — bukan halaman yang dikunci login. */
    public function test_profil_editor_publik_dapat_dibuka_tanpa_masuk(): void
    {
        $this->get('/penyedia/budi-edit')->assertOk();
    }

    /** Sub-rute dasbor penyedia tetap dijaga. */
    public function test_sub_rute_dasbor_penyedia_dijaga_login(): void
    {
        foreach (['dashboard', 'layanan', 'portofolio', 'buka', 'verifikasi'] as $sub) {
            $this->get("/penyedia/{$sub}")->assertRedirect('/masuk');
        }
    }
}
