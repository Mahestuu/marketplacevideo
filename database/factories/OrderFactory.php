<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Order> */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $harga = fake()->numberBetween(300, 3000) * 1000;

        return [
            'code' => strtoupper(fake()->unique()->bothify('?#?#')),
            'customer_id' => User::factory(),
            'provider_id' => User::factory(),
            'conversation_id' => null,
            'snapshot' => [
                'title' => fake()->sentence(4),
                'price' => $harga,
                'deliveryDays' => 4,
                'revisions' => 2,
                'includes' => ['Berkas akhir MP4'],
                'note' => '',
            ],
            'price' => $harga,
            'amount_paid' => 0,
            'status' => Order::MENUNGGU_PEMBAYARAN,
            'deadline_at' => null,
            'revision_limit' => 2,
            'revision_used' => 0,
        ];
    }

    public function dikerjakan(): static
    {
        return $this->state(fn (array $atribut) => [
            'status' => Order::DIKERJAKAN,
            'amount_paid' => $atribut['price'],
            'deadline_at' => now()->addDays(3),
        ]);
    }

    public function terlambat(): static
    {
        return $this->state(fn (array $atribut) => [
            'status' => Order::DIKERJAKAN,
            'amount_paid' => $atribut['price'],
            'deadline_at' => now()->subDays(2),
        ]);
    }

    public function selesai(): static
    {
        return $this->state(fn (array $atribut) => [
            'status' => Order::SELESAI,
            'amount_paid' => $atribut['price'],
            'deadline_at' => now()->subDays(5),
            'completed_at' => now()->subDays(4),
        ]);
    }
}
