<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    protected $model = Payment::class;

    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'method' => 'transfer',
            'amount' => 850000,
            'proof_path' => 'bukti/'.fake()->uuid().'.jpg',
            'sender_name' => fake()->name(),
            'sender_bank' => fake()->randomElement(['BCA', 'BRI', 'Mandiri', 'BNI']),
            'confirmed_at' => null,
            'confirmed_by' => null,
        ];
    }

    public function terkonfirmasi(): static
    {
        return $this->state(fn (array $atribut) => [
            'confirmed_at' => now(),
            'confirmed_by' => $atribut['order_id'] ? Order::find($atribut['order_id'])?->provider_id : null,
        ]);
    }
}
