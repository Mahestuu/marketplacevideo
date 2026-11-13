<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HealthTest extends TestCase
{
    use RefreshDatabase;

    public function test_mengembalikan_status_ok_beserta_versi_dan_keadaan_basis_data(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('database', 'ok')
            ->assertJsonStructure(['status', 'version', 'database', 'waktu']);
    }

    public function test_menolak_metode_selain_get(): void
    {
        $this->postJson('/api/v1/health')->assertStatus(405);
    }
}
