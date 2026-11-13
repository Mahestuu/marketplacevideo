<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Conversation> */
class ConversationFactory extends Factory
{
    protected $model = Conversation::class;

    public function definition(): array
    {
        return [
            'code' => 'C'.fake()->unique()->numberBetween(10, 99999),
            'customer_id' => User::factory(),
            'provider_id' => User::factory(),
            'status' => Conversation::AKTIF,
            'last_message_at' => now(),
        ];
    }
}
