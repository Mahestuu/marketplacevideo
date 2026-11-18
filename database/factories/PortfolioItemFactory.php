<?php

namespace Database\Factories;

use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PortfolioItem>
 */
class PortfolioItemFactory extends Factory
{
    protected $model = PortfolioItem::class;

    public function definition(): array
    {
        return [
            'provider_id' => User::factory(),
            'title' => fake()->sentence(3),
            'video_url' => 'https://youtu.be/'.fake()->regexify('[A-Za-z0-9]{11}'),
            'cover_path' => null,
            'category_id' => null,
            'description' => null,
            'format' => PortfolioItem::FORMAT_SHORT,
            'duration_seconds' => fake()->numberBetween(15, 600),
            'video_source' => PortfolioItem::SUMBER_TAUTAN,
            'sort' => fake()->numberBetween(1, 20),
        ];
    }
}
