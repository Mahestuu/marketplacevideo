<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderEventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'fromStatus' => $this->from_status,
            'toStatus' => $this->to_status,
            'note' => $this->note,
            'actorName' => $this->whenLoaded('actor', fn () => $this->actor?->name),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
