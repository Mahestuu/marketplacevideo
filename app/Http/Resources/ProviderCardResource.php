<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Kartu penyedia publik. Tidak memuat rekening bank, email, atau nomor telepon.
 */
class ProviderCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->user_id,
            'username' => $this->username,
            'displayName' => $this->display_name,
            'bio' => $this->bio,
            'skills' => $this->skills ?? [],
            'city' => $this->city,
            'avatarUrl' => $this->whenLoaded('user', fn () => $this->user->avatar),
            'ratingAvg' => (float) $this->rating_avg,
            'reviewCount' => $this->review_count,
            'ordersDone' => $this->orders_done,
            'disputesLost' => $this->disputes_lost,
            'verificationStatus' => $this->verification_status,
            'verifiedAt' => $this->verified_at?->toIso8601String(),
        ];
    }
}
