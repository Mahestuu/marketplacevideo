<?php

namespace App\Http\Resources;

use App\Models\ProviderProfile;
use App\Services\PenyimpananFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Profil publik editor. Tanpa rekening bank, email, atau nomor telepon —
 * yang tidak boleh dibaca orang luar tidak boleh ada di payload.
 */
class ProfilPenyediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'username' => $this->username,
            // Dibutuhkan tombol "Mulai percakapan": percakapan dibuka per orang,
            // bukan per layanan, jadi halaman profil harus menyebut orangnya.
            'userId' => $this->user_id,
            'displayName' => $this->display_name,
            'bio' => $this->bio,
            'city' => $this->city,
            'skills' => $this->skills ?? [],
            'coverUrl' => PenyimpananFoto::url($this->cover_path),
            'avatarUrl' => $this->whenLoaded('user', fn () => $this->user->avatar),
            'ratingAvg' => (float) $this->rating_avg,
            'reviewCount' => $this->review_count,
            'ordersDone' => $this->orders_done,
            'disputesLost' => $this->disputes_lost,
            'terverifikasi' => $this->verification_status === ProviderProfile::STATUS_DISETUJUI,
            'verificationStatus' => $this->verification_status,
            'verificationNote' => $this->verification_note,
            'submittedAt' => $this->verification_submitted_at?->toIso8601String(),
            'verifiedAt' => $this->verified_at?->toIso8601String(),
            'portfolioUrl' => $this->portfolio_url,
            // Rekening hanya untuk pemilik profil. Resource ini juga menyajikan
            // halaman publik `/penyedia/{username}`; mengirim rekening ke sana
            // berarti membocorkan tujuan pembayaran editor ke siapa pun.
            'bankName' => $this->when($this->milikPemilik($request), fn () => $this->bank_name),
            'bankAccount' => $this->when($this->milikPemilik($request), fn () => $this->getBankAccountMaskedAttribute()),
            'jumlahKarya' => $this->whenCounted('portfolio'),
            'hargaMulai' => $this->when(
                isset($this->harga_mulai),
                fn () => $this->harga_mulai !== null ? (int) $this->harga_mulai : null,
            ),
        ];
    }

    /** Pemilik profil atau admin — bukan pengunjung halaman publik. */
    private function milikPemilik(Request $request): bool
    {
        $user = $request->user();

        return $user !== null
            && ($user->id === $this->user_id || in_array($user->role, ['admin', 'super_admin'], true));
    }
}
