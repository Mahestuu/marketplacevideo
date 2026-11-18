<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Review;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Review>
 */
class ReviewFactory extends Factory
{
    protected $model = Review::class;

    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'customer_id' => fn (array $atribut) => Order::find($atribut['order_id'])?->customer_id,
            'provider_id' => fn (array $atribut) => Order::find($atribut['order_id'])?->provider_id,
            'rating' => fake()->numberBetween(4, 5),
            'body' => fake()->sentence(10),
            'provider_reply' => null,
            'replied_at' => null,
        ];
    }
}
