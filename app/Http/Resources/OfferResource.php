<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'status' => $this->status,
            'brief' => $this->brief,
            'price' => (int) $this->price,
            'currency' => 'IDR',
            'deliveryDays' => $this->delivery_days,
            'revisions' => $this->revisions,
            'revisionDays' => $this->revision_days,
            'includes' => $this->includes ?? [],
            'note' => $this->note,
            'expiresAt' => $this->expires_at?->toIso8601String(),
            'createdAt' => $this->created_at?->toIso8601String(),
            'conversationCode' => $this->whenLoaded('conversation', fn () => $this->conversation?->code),
            'createdBy' => new UserResource($this->whenLoaded('creator')),
        ];
    }
}
