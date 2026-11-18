<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Pengguna lain dilihat publik: nama dan inisial saja.
 *
 * `providerProfile` hanya memuat status verifikasi dan username — bukan
 * rekening, bukan email, bukan telepon. Percakapan membutuhkannya untuk
 * menentukan apakah tombol kirim penawaran terbuka.
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'inisial' => $this->inisial,
            'avatarUrl' => $this->avatar,
            'providerProfile' => $this->when(
                $this->relationLoaded('providerProfile') && $this->providerProfile !== null,
                fn () => [
                    'username' => $this->providerProfile->username,
                    'displayName' => $this->providerProfile->display_name,
                    'verificationStatus' => $this->providerProfile->verification_status,
                ],
            ),
        ];
    }
}
