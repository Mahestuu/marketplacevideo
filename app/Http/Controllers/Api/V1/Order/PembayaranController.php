<?php

namespace App\Http\Controllers\Api\V1\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\UnggahBuktiRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Payment;
use App\Services\MesinOrder;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Pembayaran di luar platform (spec 9.6).
 *
 * Tidak ada escrow: customer mentransfer langsung ke rekening editor, lalu
 * mengunggah bukti. Editor memeriksa mutasi dan menekan konfirmasi. Satu order
 * boleh punya beberapa baris pembayaran — transfer terpecah, atau transfer
 * pertama salah nominal.
 */
class PembayaranController extends Controller
{
    use AuthorizesRequests;

    public function unggah(UnggahBuktiRequest $request, string $code): JsonResponse
    {
        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('unggahBukti', $order);

        $data = $request->validated();

        $jalur = $request->file('proof')->store('bukti', 'privat');

        $bayar = Payment::create([
            'order_id' => $order->id,
            'method' => 'transfer',
            'amount' => $data['amount'],
            'proof_path' => $jalur,
            'sender_name' => $data['senderName'] ?? null,
            'sender_bank' => $data['senderBank'] ?? null,
        ]);

        // Unggahan pertama memindahkan order ke menunggu_konfirmasi. Unggahan
        // berikutnya tidak, karena order sudah di sana.
        if ($order->status === Order::MENUNGGU_PEMBAYARAN) {
            app(MesinOrder::class)->pindah(
                $order,
                Order::MENUNGGU_KONFIRMASI,
                $request->user(),
                'bukti transfer diunggah',
            );
        }

        return response()->json([
            'id' => $bayar->id,
            'amountPaid' => $order->fresh()->totalTerkonfirmasi(),
            'sisaTagihan' => $order->fresh()->sisaTagihan(),
            'status' => $order->fresh()->status,
        ], 201);
    }

    /**
     * Konfirmasi pembayaran oleh editor. Bila total terkonfirmasi menutup
     * harga, order masuk dikerjakan dan tenggat dihitung dari detik ini —
     * bukan dari penawaran diterima.
     */
    public function konfirmasi(Request $request, string $code): OrderResource|JsonResponse
    {
        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('konfirmasiPembayaran', $order);

        $hasil = DB::transaction(function () use ($order, $request) {
            $order->payments()
                ->whereNull('confirmed_at')
                ->update([
                    'confirmed_at' => now(),
                    'confirmed_by' => $request->user()->id,
                ]);

            $segar = $order->fresh();
            $total = $segar->totalTerkonfirmasi();

            if ($total >= (int) $segar->price) {
                $segar->amount_paid = $total;
                $segar->save();

                $hari = (int) ($segar->snapshot['deliveryDays'] ?? 3);
                $segar->deadline_at = now()->addDays($hari);
                $segar->save();

                app(MesinOrder::class)->pindah(
                    $segar,
                    Order::DIKERJAKAN,
                    $request->user(),
                    'pembayaran dikonfirmasi penuh',
                );
            } else {
                $segar->amount_paid = $total;
                $segar->save();
            }

            return $segar;
        });

        return new OrderResource($hasil->load(['customer', 'provider', 'events']));
    }

    public function tolak(Request $request, string $code): OrderResource
    {
        $data = $request->validate(['reason' => ['required', 'string', 'max:300']]);

        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('tolakPembayaran', $order);

        DB::transaction(function () use ($order, $request, $data) {
            // Bukti yang ditolak ditandai terkonfirmasi-batal supaya tidak ikut
            // terhitung di konfirmasi berikutnya. Barisnya tetap ada sebagai
            // riwayat: menghapusnya membuat sengketa kehilangan bukti.
            $order->payments()->whereNull('confirmed_at')->delete();

            app(MesinOrder::class)->pindah(
                $order,
                Order::MENUNGGU_PEMBAYARAN,
                $request->user(),
                'pembayaran ditolak: '.$data['reason'],
            );
        });

        return new OrderResource($order->fresh()->load(['customer', 'provider', 'events']));
    }

    /**
     * Sajikan bukti transfer. Hanya pihak order dan admin.
     */
    public function bukti(Request $request, string $code, int $id): StreamedResponse
    {
        $order = Order::where('code', $code)->firstOrFail();
        $this->authorize('view', $order);

        $bayar = $order->payments()->findOrFail($id);

        abort_if($bayar->proof_path === null, 404, 'Bukti tidak ada.');

        return Storage::disk('privat')->response($bayar->proof_path);
    }
}
