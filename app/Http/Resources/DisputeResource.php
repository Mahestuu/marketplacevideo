<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DisputeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'category' => $this->category,
            'categoryLabel' => $this->kategori_label,
            'body' => $this->body,
            'status' => $this->status,
            'openedAt' => $this->opened_at?->toIso8601String(),
            'closedAt' => $this->closed_at?->toIso8601String(),
            'orderCode' => $this->whenLoaded('order', fn () => $this->order?->code),
            'orderTitle' => $this->whenLoaded('order', fn () => $this->order?->snapshot['title'] ?? null),
            'openedBy' => new UserResource($this->whenLoaded('opener')),
            'decisions' => DisputeDecisionResource::collection($this->whenLoaded('decisions')),
            'attachments' => DisputeAttachmentResource::collection($this->whenLoaded('attachments')),
        ];
    }
}
