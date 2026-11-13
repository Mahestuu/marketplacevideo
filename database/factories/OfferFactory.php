<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Offer> */
class OfferFactory extends Factory
{
    protected $model = Offer::class;

    public function definition(): array
    {
        return [
            'code' => 'OF-'.fake()->unique()->numberBetween(10, 99999),
            'conversation_id' => Conversation::factory(),
            'created_by' => fn (array $atribut) => Conversation::find($atribut['conversation_id'])->provider_id,
            'brief' => ['ringkas' => 'Lima klip vertikal dari satu sesi podcast.'],
            'price' => fake()->numberBetween(300, 3000) * 1000,
            'delivery_days' => fake()->numberBetween(2, 7),
            'revisions' => 2,
            'revision_days' => 1,
            'includes' => ['5 klip 9:16', 'Subtitle Indonesia'],
            'status' => Offer::TERKIRIM,
            'expires_at' => now()->addDays(7),
        ];
    }

    public function kedaluwarsa(): static
    {
        return $this->state(fn () => ['expires_at' => now()->subDay()]);
    }
}
