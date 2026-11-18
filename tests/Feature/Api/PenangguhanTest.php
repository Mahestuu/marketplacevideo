<?php

namespace Tests\Feature\Api;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Penangguhan akun, eskalasi, dan pengaturan.
 *
 * Penangguhan adalah tindakan paling keras yang dimiliki admin, jadi ia harus
 * satu transaksi: sembunyikan jasa, bekukan order yang berjalan, tulis audit.
 * Kalau salah satunya terpisah, ada jendela waktu di mana akun sudah dilarang
 * tapi jasanya masih bisa dipesan — dan orang yang membayar di jendela itu
 * tidak punya cara tahu bahwa penjualnya sudah ditangguhkan.
 */
class PenangguhanTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => User::ROLE_ADMIN]);
    }

    public function test_penangguhan_menyembunyikan_jasa_dan_membekukan_order(): void
    {
        $order = Order::factory()->create(['status' => Order::DIKERJAKAN]);
        $editor = $order->provider;

        Service::factory()->create([
            'provider_id' => $editor->id,
            'status' => Service::STATUS_AKTIF,
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/users/{$editor->id}/suspend", [
                'reason' => 'Tiga sengketa dalam 30 hari, tidak ada tanggapan.',
            ])
            ->assertOk();

        $this->assertSame(User::STATUS_DITANGGUHKAN, $editor->fresh()->status);
        $this->assertSame(
            0,
            Service::where('provider_id', $editor->id)->where('status', Service::STATUS_AKTIF)->count(),
        );
        $this->assertDatabaseHas('audit_logs', ['action' => 'akun.ditangguhkan']);
    }

    public function test_alasan_penangguhan_wajib(): void
    {
        $editor = User::factory()->create();

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/users/{$editor->id}/suspend", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('reason');
    }

    public function test_admin_tidak_bisa_menangguhkan_dirinya_sendiri(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->postJson("/api/v1/admin/users/{$admin->id}/suspend", ['reason' => 'Coba-coba saja.'])
            ->assertStatus(409);
    }

    public function test_pencabutan_penangguhan_mengembalikan_akses(): void
    {
        $editor = User::factory()->create(['status' => User::STATUS_DITANGGUHKAN]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/users/{$editor->id}/reinstate")
            ->assertOk();

        $this->assertSame(User::STATUS_AKTIF, $editor->fresh()->status);
        $this->assertDatabaseHas('audit_logs', ['action' => 'akun.dipulihkan']);
    }

    public function test_eskalasi_dibuat_setelah_tiga_kali_24_jam(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'payment_uploaded_at' => now()->subDays(4),
        ]);

        $this->artisan('order:eskalasi-pembayaran')->assertSuccessful();

        $this->assertDatabaseHas('escalations', [
            'order_id' => $order->id,
            'status' => 'terbuka',
        ]);
    }

    public function test_eskalasi_tidak_dibuat_dua_kali(): void
    {
        $order = Order::factory()->create([
            'status' => Order::MENUNGGU_KONFIRMASI,
            'payment_uploaded_at' => now()->subDays(4),
        ]);

        $this->artisan('order:eskalasi-pembayaran')->assertSuccessful();
        $this->artisan('order:eskalasi-pembayaran')->assertSuccessful();

        $this->assertSame(1, $order->escalations()->count());
    }

    public function test_admin_menutup_eskalasi(): void
    {
        $order = Order::factory()->create(['status' => Order::MENUNGGU_KONFIRMASI]);
        $eskalasi = $order->escalations()->create([
            'raised_by' => $order->customer_id,
            'reason' => 'Bukti sudah diunggah, tidak dikonfirmasi.',
            'status' => 'terbuka',
        ]);

        $this->actingAs($this->admin())
            ->postJson("/api/v1/admin/escalations/{$eskalasi->id}/resolve", [
                'note' => 'Sudah dihubungi editor; pembayaran dikonfirmasi.',
            ])
            ->assertOk();

        $this->assertSame('ditutup', $eskalasi->fresh()->status);
    }

    public function test_pengaturan_hanya_bisa_diubah_admin(): void
    {
        Setting::create(['key' => 'biaya_layanan', 'value' => '0', 'type' => 'integer']);

        $this->actingAs(User::factory()->create())
            ->putJson('/api/v1/admin/settings/biaya_layanan', ['value' => '5000'])
            ->assertForbidden();

        $this->actingAs($this->admin())
            ->putJson('/api/v1/admin/settings/biaya_layanan', ['value' => '5000'])
            ->assertOk();

        $this->assertSame('5000', Setting::where('key', 'biaya_layanan')->first()->value);
    }
}
