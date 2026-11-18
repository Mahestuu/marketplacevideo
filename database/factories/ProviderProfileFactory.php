<?php

namespace Database\Factories;

use App\Models\ProviderProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ProviderProfile> */
class ProviderProfileFactory extends Factory
{
    protected $model = ProviderProfile::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'username' => fake()->unique()->slug(3),
            'display_name' => fake('id_ID')->firstName().' Edit',
            'bio' => fake('id_ID')->sentence(12),
            'skills' => ['Premiere Pro', 'CapCut'],
            'city' => fake('id_ID')->city(),
            'bank_name' => 'BCA',
            'bank_account' => (string) fake()->numerify('##########'),
            'bank_holder' => fake('id_ID')->name(),
            'verification_status' => ProviderProfile::STATUS_DISETUJUI,
            'verified_at' => now(),
            'rating_avg' => 0,
            'review_count' => 0,
            'orders_done' => 0,
            'disputes_lost' => 0,
        ];
    }

    public function menunggu(): static
    {
        return $this->state(fn () => [
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
            'verified_at' => null,
        ]);
    }

    public function ditolak(): static
    {
        return $this->state(fn () => [
            'verification_status' => ProviderProfile::STATUS_DITOLAK,
            'verification_note' => 'Dokumen tidak terbaca. Silakan ajukan ulang.',
            'verified_at' => null,
        ]);
    }

    public function belumDiajukan(): static
    {
        return $this->state(fn () => [
            'verification_status' => ProviderProfile::STATUS_BELUM_DIAJUKAN,
            'verified_at' => null,
        ]);
    }
}
