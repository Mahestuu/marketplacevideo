<?php

namespace App\Http\Controllers\Api\V1\Provider;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProviderController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $saya = $request->user();

        // Pendapatan = pembayaran terkonfirmasi pada order yang tidak batal dan
        // tidak dimenangkan pelanggan. Uang yang belum dikonfirmasi bukan uang.
        $pendapatan = Payment::query()
            ->whereNotNull('confirmed_at')
            ->whereHas('order', fn ($q) => $q
                ->where('provider_id', $saya->id)
                ->whereNotIn('status', [Order::DIBATALKAN]))
            ->sum('amount');

        $bulanIni = Payment::query()
            ->whereNotNull('confirmed_at')
            ->where('confirmed_at', '>=', now()->startOfMonth())
            ->whereHas('order', fn ($q) => $q
                ->where('provider_id', $saya->id)
                ->whereNotIn('status', [Order::DIBATALKAN]))
            ->sum('amount');

        return response()->json([
            'data' => [
                'activeOrders' => Order::where('provider_id', $saya->id)->aktif()->count(),
                'lateOrders' => Order::where('provider_id', $saya->id)->terlambat()->count(),
                'pendingOffers' => Offer::where('created_by', $saya->id)
                    ->where('status', Offer::TERKIRIM)
                    ->where('expires_at', '>', now())
                    ->count(),
                'earnings' => (int) $pendapatan,
                'earningsThisMonth' => (int) $bulanIni,
                'services' => $saya->services()->count(),
            ],
        ]);
    }
}
