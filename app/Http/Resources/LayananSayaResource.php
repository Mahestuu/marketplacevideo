<?php

namespace App\Http\Resources;

use App\Services\PenyimpananFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Layanan dari sudut pemiliknya: termasuk yang masih draft dan yang sudah
 * disembunyikan. Pembaca publik memakai ServiceResource, bukan ini.
 */
class LayananSayaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'format' => $this->format,
            'priceFrom' => (int) $this->price_from,
            'currency' => $this->currency,
            'deliveryDays' => $this->delivery_days,
            'revisions' => $this->revisions,
            'includes' => $this->includes ?? [],
            'coverUrl' => PenyimpananFoto::url($this->cover_path),
            'status' => $this->status,
            'views' => $this->views,
            'categoryId' => $this->category_id,
            'kategori' => $this->whenLoaded('category', fn () => $this->category?->name),
        ];
    }
}
