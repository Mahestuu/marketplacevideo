<?php

namespace Database\Factories;

use App\Models\Dispute;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Dispute> */
class DisputeFactory extends Factory
{
    protected $model = Dispute::class;

    public function definition(): array
    {
        return [
            'code' => 'S'.fake()->unique()->numberBetween(1, 9999),
            'order_id' => Order::factory(),
            'opened_by' => fn (array $a) => Order::find($a['order_id'])->customer_id,
            'category' => fake()->randomElement(Dispute::KATEGORI),
            'body' => fake('id_ID')->paragraph(2),
            'status' => Dispute::TERBUKA,
            'opened_at' => now()->subDay(),
        ];
    }

    public function ditutup(): static
    {
        return $this->state(fn () => [
            'status' => Dispute::DITUTUP,
            'closed_at' => now()->subDay(),
        ]);
    }
}
