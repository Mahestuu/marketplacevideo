<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DisputeDecisionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'decision' => $this->decision,
            'note' => $this->note,
            'isFinal' => (bool) $this->is_final,
            'decidedByName' => $this->whenLoaded('decider', fn () => $this->decider?->name),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
