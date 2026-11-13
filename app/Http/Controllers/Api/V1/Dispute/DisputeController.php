<?php

namespace App\Http\Controllers\Api\V1\Dispute;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisputeResource;
use App\Models\Dispute;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DisputeController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $saya = $request->user();

        $q = Dispute::with(['order', 'opener', 'decisions.decider', 'attachments'])
            ->orderByDesc('opened_at');

        if (! $saya->isAdmin()) {
            $q->whereHas('order', fn ($w) => $w
                ->where('customer_id', $saya->id)
                ->orWhere('provider_id', $saya->id));
        }

        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return DisputeResource::collection($q->get());
    }
}
