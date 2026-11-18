<?php

namespace App\Http\Controllers\Api\V1\Chat;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Membuka percakapan dari halaman layanan.
 *
 * Percakapan adalah per pasangan orang, bukan per layanan: orang tidak mau
 * punya lima thread untuk lima layanan dari editor yang sama. Karena itu,
 * layanan yang barusan diklik hanya meninggalkan jejak pada thread baru (satu
 * pesan sistem). Pada thread yang sudah ada, layanan itu cuma mengisi draft
 * pesan pertama supaya thread lama tidak dipenuhi penanda konteks.
 */
class MulaiPercakapanController extends Controller
{
    public function simpan(Request $request): JsonResponse
    {
        $data = $request->validate([
            'serviceId' => ['nullable', 'integer', 'exists:services,id'],
            'providerId' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        $layanan = isset($data['serviceId'])
            ? Service::with('provider')->find($data['serviceId'])
            : null;

        $providerId = $layanan?->provider_id ?? ($data['providerId'] ?? null);

        if ($providerId === null) {
            throw ValidationException::withMessages([
                'serviceId' => 'Pilih layanan atau editor lebih dulu.',
            ]);
        }

        if ($providerId === $request->user()->id) {
            throw ValidationException::withMessages([
                'serviceId' => 'Tidak bisa membuka percakapan dengan diri sendiri.',
            ]);
        }

        $customerId = $request->user()->id;

        $percakapan = Conversation::where('customer_id', $customerId)
            ->where('provider_id', $providerId)
            ->first();

        if ($percakapan !== null) {
            return response()->json([
                'code' => $percakapan->code,
                'dibuat' => false,
                'draft' => $layanan
                    ? "Halo, saya tertarik dengan {$layanan->title}"
                    : null,
            ]);
        }

        $percakapan = Conversation::create([
            'code' => self::kodeUnik(),
            'customer_id' => $customerId,
            'provider_id' => $providerId,
            'status' => Conversation::AKTIF,
        ]);

        if ($layanan !== null) {
            $percakapan->messages()->create([
                'sender_id' => null,
                'type' => Message::TIPE_SISTEM,
                'body' => "{$request->user()->name} membuka percakapan dari layanan \"{$layanan->title}\".",
            ]);
            $percakapan->last_message_at = now();
            $percakapan->save();
        }

        return response()->json([
            'code' => $percakapan->code,
            'dibuat' => true,
            'draft' => null,
        ], 201);
    }

    /**
     * Empat karakter besar tanpa huruf yang mirip angka. Kode ini dibaca orang
     * dari layar dan kadang diketik ulang, jadi 0/O dan 1/I dibuang.
     */
    public static function kodeUnik(): string
    {
        $abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

        do {
            $kode = '';
            for ($i = 0; $i < 4; $i++) {
                $kode .= $abjad[random_int(0, strlen($abjad) - 1)];
            }
        } while (Conversation::where('code', $kode)->exists());

        return $kode;
    }
}
