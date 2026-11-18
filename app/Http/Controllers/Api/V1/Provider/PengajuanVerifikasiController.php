<?php

namespace App\Http\Controllers\Api\V1\Provider;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProfilPenyediaResource;
use App\Models\ProviderProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Pengajuan verifikasi dari sisi editor.
 *
 * Verifikasi bukan syarat memasang karya atau layanan — itu syarat menerima
 * order. Karena itu pengajuan tidak mengunci apa pun: editor tetap bisa
 * menambah karya sambil menunggu diperiksa.
 */
class PengajuanVerifikasiController extends Controller
{
    public function ajukan(Request $request): JsonResponse
    {
        $user = $request->user();
        $profil = $user->providerProfile;

        if (! $profil) {
            return response()->json(['message' => 'Buka jasa dulu sebelum mengajukan verifikasi.'], 409);
        }

        if ($profil->verification_status === ProviderProfile::STATUS_MENUNGGU) {
            return response()->json(['message' => 'Pengajuan Anda sedang diperiksa.'], 409);
        }

        if ($profil->verification_status === ProviderProfile::STATUS_DISETUJUI) {
            return response()->json(['message' => 'Akun Anda sudah terverifikasi.'], 409);
        }

        $data = $request->validate([
            'portfolioUrl' => ['required', 'string', 'url', 'max:190'],
            'bankName' => ['required', 'string', 'max:60'],
            'bankAccount' => ['required', 'string', 'regex:/^[0-9]{6,20}$/'],
            'bankHolder' => ['required', 'string', 'max:80'],
            'ktp' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'bukuRekening' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'portfolioUrl.url' => 'Tautan portofolio harus berupa alamat lengkap, termasuk https://.',
            'bankAccount.regex' => 'Nomor rekening hanya angka, 6 sampai 20 digit.',
            'ktp.required' => 'Foto KTP wajib dilampirkan.',
        ]);

        // Rekening dikunci selama ada order aktif: mengubah tujuan pembayaran di
        // tengah order membuat bukti transfer pelanggan menunjuk rekening lain.
        if ($profil->punyaOrderAktif()) {
            $sekarang = [
                'bank_name' => $profil->bank_name,
                'bank_account' => $profil->bank_account,
                'bank_holder' => $profil->bank_holder,
            ];
            $diminta = [
                'bank_name' => $data['bankName'],
                'bank_account' => $data['bankAccount'],
                'bank_holder' => $data['bankHolder'],
            ];
            if ($sekarang !== $diminta) {
                return response()->json([
                    'message' => 'Rekening tidak bisa diubah selama ada order berjalan. Selesaikan atau batalkan order dulu.',
                ], 409);
            }
        }

        $profil->update([
            'portfolio_url' => $data['portfolioUrl'],
            'bank_name' => $data['bankName'],
            'bank_account' => $data['bankAccount'],
            'bank_holder' => $data['bankHolder'],
            'verification_status' => ProviderProfile::STATUS_MENUNGGU,
            'verification_submitted_at' => now(),
            'verification_note' => null,
        ]);

        $this->simpanDokumen($profil, $request);

        return (new ProfilPenyediaResource($profil->fresh()->load('user')))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Dokumen identitas disimpan di disk privat. Bukti KTP bukan foto publik:
     * disk `public` menyajikannya ke siapa pun yang menebak namanya.
     */
    private function simpanDokumen(ProviderProfile $profil, Request $request): void
    {
        foreach (['ktp' => 'ktp_path', 'bukuRekening' => 'buku_rekening_path'] as $input => $kolom) {
            if (! $request->hasFile($input)) {
                continue;
            }
            $lama = $profil->{$kolom};
            if ($lama) {
                \Storage::disk('privat')->delete($lama);
            }
            $path = $request->file($input)->store("verifikasi/{$profil->id}", 'privat');
            $profil->forceFill([$kolom => $path])->save();
        }
    }
}
