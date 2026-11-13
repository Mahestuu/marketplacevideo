<?php

namespace App\Http\Controllers\Api\V1\Order;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $saya = $request->user()->id;

        $q = Order::query()
            ->where(fn ($w) => $w->where('customer_id', $saya)->orWhere('provider_id', $saya))
            ->with(['customer', 'provider', 'conversation'])
            ->latest();

        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        if ($request->query('sisi') === 'penyedia') {
            $q->where('provider_id', $saya);
        } elseif ($request->query('sisi') === 'pelanggan') {
            $q->where('customer_id', $saya);
        }

        return OrderResource::collection($q->paginate(20)->withQueryString());
    }

    public function show(Request $request, string $code): OrderResource
    {
        $order = Order::where('code', $code)
            ->with([
                'customer',
                'provider',
                'conversation',
                'events.actor',
                'deliveries',
                'review',
                'disputes.opener',
                'disputes.decisions.decider',
                'disputes.attachments',
            ])
            ->firstOrFail();

        $this->authorize('view', $order);

        return new OrderResource($order);
    }
}
