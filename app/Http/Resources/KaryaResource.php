<?php

namespace App\Http\Resources;

use App\Services\PenyimpananFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Satu karya di dinding portofolio.
 *
 * `videoUrl` bisa null saat kelak karya diunggah langsung ke server: tautan
 * kosong bukan kerusakan, itu memang bentuk karya unggahan.
 */
class KaryaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'videoUrl' => $this->video_url,
            'coverUrl' => PenyimpananFoto::url($this->cover_path),
            'format' => $this->format,
            'durationSeconds' => $this->duration_seconds,
            'description' => $this->description,
            'sort' => $this->sort,
            'kategori' => $this->whenLoaded('category', fn () => $this->category?->name),
        ];
    }
}
