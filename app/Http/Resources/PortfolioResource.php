<?php

namespace App\Http\Resources;

use App\Services\PenyimpananFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PortfolioResource extends JsonResource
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
        ];
    }
}
