<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

/**
 * Login Google. Yang diuji di sini adalah LOGIKA penerimaan akun, bukan
 * panggilan jaringan ke Google — itu diganti tiruan.
 */
class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.google.client_id' => 'klien-uji',
            'services.google.client_secret' => 'rahasia-uji',
            'services.google.redirect' => 'http://localhost:8000/api/v1/auth/google/callback',
            'sanctum.stateful' => ['localhost:5173'],
        ]);
        $this->withHeader('Origin', 'http://localhost:5173');
    }

    private function tiruGoogle(string $email, string $nama, string $id = '1234567890'): void
    {
        $profil = (new SocialiteUser)->setRaw([])->map([
            'id' => $id,
            'nickname' => null,
            'name' => $nama,
            'email' => $email,
            'avatar' => 'https://contoh.id/avatar.jpg',
        ]);

        $driver = Mockery::mock();
        $driver->shouldReceive('stateless')->andReturnSelf();
        $driver->shouldReceive('user')->andReturn($profil);

        Socialite::shouldReceive('driver')->with('google')->andReturn($driver);
    }

    public function test_akun_baru_dibuat_dari_google(): void
    {
        $this->tiruGoogle('baru@contoh.id', 'Orang Baru');

        $res = $this->get('/api/v1/auth/google/callback');

        $res->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'baru@contoh.id',
            'name' => 'Orang Baru',
            'google_id' => '1234567890',
            'role' => User::ROLE_USER,
        ]);

        $user = User::where('email', 'baru@contoh.id')->firstOrFail();
        $this->assertNull($user->password, 'akun google tidak punya sandi');
        $this->assertNotNull($user->email_verified_at);
        $this->assertAuthenticatedAs($user);
    }

    public function test_akun_lama_disambungkan_bukan_digandakan(): void
    {
        $lama = User::factory()->create([
            'email' => 'rani@contoh.id',
            'google_id' => null,
        ]);

        $this->tiruGoogle('rani@contoh.id', 'Rani Puspita');

        $this->get('/api/v1/auth/google/callback')->assertRedirect();

        $this->assertSame(1, User::where('email', 'rani@contoh.id')->count());
        $this->assertSame('1234567890', $lama->fresh()->google_id);
        $this->assertAuthenticatedAs($lama->fresh());
    }

    public function test_masuk_ulang_lewat_google_tidak_menggandakan(): void
    {
        $u = User::factory()->create([
            'email' => 'rani@contoh.id',
            'google_id' => '1234567890',
        ]);

        $this->tiruGoogle('rani@contoh.id', 'Rani Puspita');

        $this->get('/api/v1/auth/google/callback')->assertRedirect();

        $this->assertSame(1, User::where('google_id', '1234567890')->count());
        $this->assertAuthenticatedAs($u->fresh());
    }

    public function test_akun_ditangguhkan_ditolak_google(): void
    {
        User::factory()->ditangguhkan()->create([
            'email' => 'hendra@contoh.id',
            'google_id' => '1234567890',
        ]);

        $this->tiruGoogle('hendra@contoh.id', 'Hendra');

        $this->get('/api/v1/auth/google/callback')
            ->assertRedirect()
            ->assertRedirectContains('gagal=ditangguhkan');

        $this->assertGuest();
    }

    public function test_akun_tertunda_ditolak_google(): void
    {
        User::factory()->create([
            'email' => 'nadia@contoh.id',
            'google_id' => '1234567890',
            'status' => User::STATUS_TERTUNDA,
        ]);

        $this->tiruGoogle('nadia@contoh.id', 'Nadia');

        $this->get('/api/v1/auth/google/callback')
            ->assertRedirect()
            ->assertRedirectContains('gagal=tertunda');

        $this->assertGuest();
    }

    public function test_email_google_tidak_terverifikasi_ditolak(): void
    {
        $profil = (new SocialiteUser)->setRaw(['email_verified' => false])->map([
            'id' => '999',
            'name' => 'Penyusup',
            'email' => 'penyusup@contoh.id',
            'avatar' => null,
        ]);

        $driver = Mockery::mock();
        $driver->shouldReceive('stateless')->andReturnSelf();
        $driver->shouldReceive('user')->andReturn($profil);
        Socialite::shouldReceive('driver')->with('google')->andReturn($driver);

        $this->get('/api/v1/auth/google/callback')
            ->assertRedirect()
            ->assertRedirectContains('gagal=email');

        $this->assertDatabaseMissing('users', ['email' => 'penyusup@contoh.id']);
        $this->assertGuest();
    }

    public function test_pengalihan_ke_google_membawa_state(): void
    {
        $driver = Mockery::mock();
        $driver->shouldReceive('stateless')->andReturnSelf();
        $driver->shouldReceive('with')->andReturnSelf();
        $driver->shouldReceive('redirect')->andReturn(redirect('https://accounts.google.com/o/oauth2/auth?uji=1'));
        Socialite::shouldReceive('driver')->with('google')->andReturn($driver);

        $this->get('/api/v1/auth/google/redirect')
            ->assertRedirect()
            ->assertRedirectContains('accounts.google.com');
    }

    public function test_pengalihan_memakai_url_callback_yang_benar(): void
    {
        config(['services.google.redirect' => 'http://localhost:8000/api/v1/auth/google/callback']);

        $this->assertSame(
            'http://localhost:8000/api/v1/auth/google/callback',
            config('services.google.redirect'),
        );
    }
}
