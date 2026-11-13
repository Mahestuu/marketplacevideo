<?php

namespace App\Http\Resources;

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
            'thumbnailUrl' => $this->thumbnail_url,
            'description' => $this->description,
            'sort' => $this->sort,
        ];
    }
}
