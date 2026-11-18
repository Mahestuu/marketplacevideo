<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'description' => $this->description,
            'format' => $this->format,
            'priceFrom' => (int) $this->price_from,
            'currency' => $this->currency,
            'deliveryDays' => $this->delivery_days,
            'revisions' => $this->revisions,
            'includes' => $this->includes ?? [],
            'status' => $this->status,
            'views' => $this->views,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'provider' => $this->when(
                $this->relationLoaded('provider') && $this->provider?->providerProfile,
                fn () => new ProviderCardResource($this->provider->providerProfile),
            ),
            'portfolio' => PortfolioResource::collection($this->whenLoaded('portfolio')),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
