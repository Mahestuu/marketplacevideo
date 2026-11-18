<?php

namespace App\Http\Controllers\Api\V1\Order;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Models\Review;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Ulasan dan balasannya. Rata-rata rating dihitung ulang di dalam transaksi
 * yang sama dengan penyimpanan ulasan — angka kepercayaan yang tertinggal satu
 * ulasan lebih buruk daripada tidak ada angka sama sekali.
 */
class UlasanController extends Controller
{
    use AuthorizesRequests;

    public function simpan(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'body' => ['nullable', 'string', 'max:1000'],
        ]);

        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('beriUlasan', $order);

        if ($order->review()->exists()) {
            abort(409, 'Order ini sudah dinilai.');
        }

        $ulasan = DB::transaction(function () use ($order, $data) {
            $ulasan = Review::create([
                'order_id' => $order->id,
                'customer_id' => $order->customer_id,
                'provider_id' => $order->provider_id,
                'rating' => $data['rating'],
                'body' => $data['body'] ?? null,
            ]);

            self::hitungUlang($order->provider_id);

            return $ulasan;
        });

        return response()->json(
            ['data' => (new ReviewResource($ulasan))->resolve()],
            201,
        );
    }

    public function balas(Request $request, int $id): ReviewResource
    {
        $data = $request->validate(['body' => ['required', 'string', 'max:1000']]);

        $ulasan = Review::findOrFail($id);

        abort_unless($ulasan->provider_id === $request->user()->id, 403, 'Hanya editor yang dinilai boleh membalas.');
        abort_if($ulasan->provider_reply !== null, 409, 'Ulasan ini sudah dibalas.');

        $ulasan->provider_reply = $data['body'];
        $ulasan->replied_at = now();
        $ulasan->save();

        return new ReviewResource($ulasan);
    }

    /**
     * Hitung ulang dari baris ulasan, bukan menambah ke angka lama. Angka lama
     * bisa saja sudah melenceng karena ulasan yang dihapus admin.
     */
    public static function hitungUlang(int $providerId): void
    {
        $profil = ProviderProfile::where('user_id', $providerId)->first();

        if ($profil === null) {
            return;
        }

        $agregat = Review::where('provider_id', $providerId)
            ->selectRaw('COUNT(*) as jumlah, COALESCE(AVG(rating), 0) as rata')
            ->first();

        $profil->review_count = (int) $agregat->jumlah;
        $profil->rating_avg = round((float) $agregat->rata, 2);
        $profil->save();
    }
}
