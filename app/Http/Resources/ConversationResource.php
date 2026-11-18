<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'status' => $this->status,
            'lastMessageAt' => $this->last_message_at?->toIso8601String(),
            'customer' => new UserResource($this->whenLoaded('customer')),
            'provider' => new UserResource($this->whenLoaded('provider')),
            'lastMessage' => new MessageResource($this->whenLoaded('lastMessage')),
            'unreadCount' => (int) ($this->unread_count ?? 0),
            'messages' => MessageResource::collection($this->whenLoaded('messages')),
            // Urutan percakapan yang sebenarnya: pesan dan penawaran dijalin
            // berdasarkan waktu. `messages` di atas tetap ada untuk pemanggil
            // lama; UI baru membaca `linimasa`.
            'linimasa' => $this->linimasa ?? [],
        ];
    }
}
