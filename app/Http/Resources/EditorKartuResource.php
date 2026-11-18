<?php

namespace App\Http\Resources;

use App\Models\ProviderProfile;
use App\Services\PenyimpananFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Satu kartu editor di halaman kategori.
 *
 * `hargaMulai` diisi controller dari layanan yang kategorinya cocok dengan
 * halaman yang sedang dibuka — bukan dari seluruh layanan editor. Kalau
 * dihitung global, kartu di kategori murah bisa memajang angka dari layanan
 * yang tidak relevan.
 */
class EditorKartuResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->user_id,
            'username' => $this->username,
            'displayName' => $this->display_name,
            'city' => $this->city,
            'skills' => $this->skills ?? [],
            'coverUrl' => PenyimpananFoto::url($this->cover_path),
            'avatarUrl' => $this->whenLoaded('user', fn () => $this->user->avatar),
            'ratingAvg' => (float) $this->rating_avg,
            'reviewCount' => $this->review_count,
            'ordersDone' => $this->orders_done,
            'disputesLost' => $this->disputes_lost,
            'terverifikasi' => $this->verification_status === ProviderProfile::STATUS_DISETUJUI,
            'baru' => (int) $this->review_count === 0,
            'hargaMulai' => $this->harga_mulai === null ? null : (int) $this->harga_mulai,
        ];
    }
}
