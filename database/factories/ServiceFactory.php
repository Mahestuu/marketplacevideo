<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    protected $model = Service::class;

    public function definition(): array
    {
        return [
            'provider_id' => User::factory(),
            'category_id' => Category::factory(),
            'format' => Service::FORMAT_KEDUANYA,
            'title' => fake()->sentence(4),
            'slug' => fake()->unique()->slug(4),
            'description' => fake()->paragraph(),
            'price_from' => fake()->numberBetween(300, 3000) * 1000,
            'currency' => 'IDR',
            'delivery_days' => fake()->numberBetween(2, 7),
            'revisions' => fake()->numberBetween(0, 3),
            'includes' => ['Berkas akhir MP4', 'Tanpa watermark'],
            'status' => Service::STATUS_AKTIF,
            'views' => fake()->numberBetween(0, 900),
        ];
    }

    public function draft(): static
    {
        return $this->state(fn () => ['status' => Service::STATUS_DRAFT]);
    }
}
