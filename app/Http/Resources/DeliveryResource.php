<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeliveryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'note' => $this->note,
            'files' => $this->files ?? [],
            'revisionNumber' => $this->revision_number,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
