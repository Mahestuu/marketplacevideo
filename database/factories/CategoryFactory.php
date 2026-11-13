<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    protected $model = Category::class;

    public function definition(): array
    {
        $nama = fake()->unique()->words(2, true);

        return [
            'parent_id' => null,
            'name' => ucfirst($nama),
            'slug' => str($nama)->slug()->value(),
            'icon' => null,
            'sort' => fake()->numberBetween(1, 20),
            'is_active' => true,
        ];
    }

    public function anakDari(Category $induk): static
    {
        return $this->state(fn () => ['parent_id' => $induk->id]);
    }
}
