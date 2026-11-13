<?php

namespace Database\Factories;

use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Message> */
class MessageFactory extends Factory
{
    protected $model = Message::class;

    public function definition(): array
    {
        return [
            'conversation_id' => Conversation::factory(),
            'sender_id' => fn (array $a) => Conversation::find($a['conversation_id'])->customer_id,
            'type' => Message::TIPE_TEKS,
            'body' => fake('id_ID')->sentence(10),
        ];
    }

    public function sistem(): static
    {
        return $this->state(fn () => [
            'sender_id' => null,
            'type' => Message::TIPE_SISTEM,
        ]);
    }
}
