<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeliveryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Kolomnya `file_path` dan `version` — bukan `files` dan
        // `revision_number`. Sebelum ini Resource membaca kolom yang tidak ada,
        // jadi setiap pengiriman tampil sebagai "versi ·" tanpa tautan meski
        // datanya tersimpan utuh.
        return [
            'id' => $this->id,
            'note' => $this->note,
            'files' => $this->file_path === null ? [] : [$this->file_path],
            'fileUrl' => $this->file_path,
            'revisionNumber' => $this->version,
            'version' => $this->version,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
