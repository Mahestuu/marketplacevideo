<?php

namespace App\Http\Controllers\Api\V1\Order;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Delivery;
use App\Models\Order;
use App\Services\MesinOrder;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Siklus kerja setelah pembayaran: kirim hasil, setujui, minta revisi, batal.
 *
 * `revision_used` naik saat customer MENEKAN minta revisi, bukan saat editor
 * mengirim ulang. Yang dibatasi penawaran adalah berapa kali customer boleh
 * meminta, bukan berapa kali editor mengirim (spec 10.2 j).
 */
class OrderTulisController extends Controller
{
    use AuthorizesRequests;

    public function kirimHasil(Request $request, string $code): OrderResource
    {
        $data = $request->validate([
            'fileUrl' => ['required', 'url', 'max:500'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('kirimHasil', $order);

        DB::transaction(function () use ($order, $request, $data) {
            $versi = (int) $order->deliveries()->max('version') + 1;

            Delivery::create([
                'order_id' => $order->id,
                'file_path' => $data['fileUrl'],
                'note' => $data['note'] ?? null,
                'version' => $versi,
                'created_at' => now(),
            ]);

            app(MesinOrder::class)->pindah(
                $order,
                Order::MENUNGGU_TINJAUAN,
                $request->user(),
                'hasil versi '.$versi.' dikirim',
            );
        });

        return new OrderResource($order->fresh()->load(['customer', 'provider', 'events', 'deliveries']));
    }

    public function setujui(Request $request, string $code): OrderResource
    {
        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('setujuiHasil', $order);

        app(MesinOrder::class)->pindah(
            $order,
            Order::SELESAI,
            $request->user(),
            'hasil disetujui pelanggan',
        );

        return new OrderResource($order->fresh()->load(['customer', 'provider', 'events']));
    }

    public function mintaRevisi(Request $request, string $code): OrderResource
    {
        $data = $request->validate([
            'reason' => ['required', 'string', 'max:500'],
        ]);

        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('mintaRevisi', $order);

        DB::transaction(function () use ($order, $request, $data) {
            $order->revision_used = $order->revision_used + 1;

            // Tenggat digeser setiap revisi diminta. Tanpa ini order tampil
            // terlambat karena prosedur yang sah, dan penanda terlambat
            // kehilangan arti.
            $hari = (int) ($order->snapshot['revisionDays'] ?? 1);
            if ($order->deadline_at !== null) {
                $order->deadline_at = $order->deadline_at->addDays(max(1, $hari));
            }
            $order->save();

            app(MesinOrder::class)->pindah(
                $order,
                Order::REVISI,
                $request->user(),
                'revisi diminta: '.$data['reason'],
            );
        });

        return new OrderResource($order->fresh()->load(['customer', 'provider', 'events']));
    }

    public function batalkan(Request $request, string $code): OrderResource
    {
        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('batalkan', $order);

        // Bukti yang sudah diunggah berarti uang sudah keluar. Batal di titik
        // itu sama dengan menyembunyikan transfer yang sudah terjadi.
        $adaBukti = $order->payments()->whereNotNull('proof_path')->exists();

        if ($adaBukti) {
            abort(409, 'Bukti transfer sudah diunggah. Selesaikan lewat percakapan atau sengketa.');
        }

        app(MesinOrder::class)->pindah(
            $order,
            Order::DIBATALKAN,
            $request->user(),
            'dibatalkan pelanggan',
        );

        return new OrderResource($order->fresh()->load(['customer', 'provider', 'events']));
    }
}
