<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Autentikasi berbasis sesi cookie (Sanctum SPA), bukan token Bearer.
 * Frontend memanggil /sanctum/csrf-cookie lebih dulu, lalu endpoint ini.
 */
class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Sanctum hanya menyalakan sesi untuk permintaan yang datang dari domain
        // stateful. Tanpa Origin, tes berperilaku seperti klien asing dan sesi
        // tidak pernah dimulai — bukan seperti frontend sungguhan.
        // Pola Sanctum dicocokkan terhadap host LENGKAP dengan port, jadi
        // 'localhost' saja tidak cocok dengan 'localhost:5173'.
        config(['sanctum.stateful' => ['localhost:5173', '127.0.0.1:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
    }

    private function daftar(array $ganti = []): array
    {
        return array_merge([
            'name' => 'Rani Puspita',
            'email' => 'rani.baru@contoh.id',
            'password' => 'rahasia-panjang-9',
            'password_confirmation' => 'rahasia-panjang-9',
        ], $ganti);
    }

    public function test_daftar_membuat_akun_dan_langsung_masuk(): void
    {
        $res = $this->postJson('/api/v1/auth/register', $this->daftar());

        $res->assertCreated()
            ->assertJsonPath('user.email', 'rani.baru@contoh.id')
            ->assertJsonPath('user.role', User::ROLE_USER)
            ->assertJsonPath('user.status', User::STATUS_AKTIF);

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', ['email' => 'rani.baru@contoh.id']);
    }

    public function test_daftar_menolak_email_ganda(): void
    {
        User::factory()->create(['email' => 'rani.baru@contoh.id']);

        $this->postJson('/api/v1/auth/register', $this->daftar())
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_daftar_menolak_sandi_pendek(): void
    {
        $this->postJson('/api/v1/auth/register', $this->daftar([
            'password' => 'pendek',
            'password_confirmation' => 'pendek',
        ]))->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_daftar_menolak_sandi_tidak_cocok(): void
    {
        $this->postJson('/api/v1/auth/register', $this->daftar([
            'password_confirmation' => 'beda-sama-sekali',
        ]))->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_daftar_tidak_pernah_memberi_peran_admin(): void
    {
        $this->postJson('/api/v1/auth/register', $this->daftar(['role' => 'admin']))
            ->assertCreated()
            ->assertJsonPath('user.role', User::ROLE_USER);
    }

    public function test_masuk_dengan_sandi_benar(): void
    {
        User::factory()->create([
            'email' => 'rani@contoh.id',
            'password' => Hash::make('rahasia-panjang-9'),
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'rani@contoh.id',
            'password' => 'rahasia-panjang-9',
        ])->assertOk()->assertJsonPath('user.email', 'rani@contoh.id');

        $this->assertAuthenticated();
    }

    public function test_masuk_menolak_sandi_salah(): void
    {
        User::factory()->create([
            'email' => 'rani@contoh.id',
            'password' => Hash::make('benar-sekali'),
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'rani@contoh.id',
            'password' => 'salah',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->assertGuest();
    }

    public function test_masuk_menolak_akun_tertunda(): void
    {
        User::factory()->create([
            'email' => 'nadia@contoh.id',
            'password' => Hash::make('rahasia-panjang-9'),
            'status' => User::STATUS_TERTUNDA,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'nadia@contoh.id',
            'password' => 'rahasia-panjang-9',
        ])->assertStatus(403);

        $this->assertGuest();
    }

    public function test_masuk_menolak_akun_ditangguhkan(): void
    {
        User::factory()->create([
            'email' => 'hendra@contoh.id',
            'password' => Hash::make('rahasia-panjang-9'),
            'status' => User::STATUS_DITANGGUHKAN,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'hendra@contoh.id',
            'password' => 'rahasia-panjang-9',
        ])->assertStatus(403)->assertJsonPath('message', fn ($m) => is_string($m) && $m !== '');
    }

    public function test_akun_google_tanpa_sandi_tidak_bisa_masuk_dengan_sandi(): void
    {
        User::factory()->lewatGoogle()->create(['email' => 'nadia@contoh.id']);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'nadia@contoh.id',
            'password' => 'apa-saja-boleh',
        ])->assertStatus(422);

        $this->assertGuest();
    }

    public function test_saya_mengembalikan_pengguna_yang_sedang_masuk(): void
    {
        $u = User::factory()->create(['name' => 'Rani Puspita']);

        $this->actingAs($u)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('user.name', 'Rani Puspita')
            ->assertJsonPath('user.role', User::ROLE_USER);
    }

    public function test_saya_menolak_tamu(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_keluar_mengakhiri_sesi(): void
    {
        $u = User::factory()->create();

        $this->actingAs($u)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertGuest();
    }

    public function test_galat_validasi_selalu_json(): void
    {
        $res = $this->post('/api/v1/auth/login', [], ['Accept' => 'application/json']);

        $res->assertStatus(422);
        $this->assertStringContainsString('application/json', (string) $res->headers->get('content-type'));
    }

    public function test_kata_sandi_tidak_pernah_ikut_terkirim(): void
    {
        $u = User::factory()->create();

        $body = $this->actingAs($u)->getJson('/api/v1/auth/me')->json('user');

        $this->assertArrayNotHasKey('password', $body);
        $this->assertArrayNotHasKey('remember_token', $body);
        $this->assertArrayNotHasKey('google_id', $body);
    }
}
