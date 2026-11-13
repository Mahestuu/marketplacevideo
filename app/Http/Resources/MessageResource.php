<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'body' => $this->body,
            'payload' => $this->payload,
            'senderId' => $this->sender_id,
            'senderName' => $this->whenLoaded('sender', fn () => $this->sender?->name),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
