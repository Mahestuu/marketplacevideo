<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DisputeAttachmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'fileUrl' => $this->file_url,
            'fileName' => $this->file_name,
            'uploadedBy' => $this->uploaded_by,
        ];
    }
}
