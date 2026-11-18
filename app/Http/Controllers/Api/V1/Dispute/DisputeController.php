<?php

namespace App\Http\Controllers\Api\V1\Dispute;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisputeResource;
use App\Models\Dispute;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DisputeController extends Controller
{
    use AuthorizesRequests;

    public function satu(Request $request, string $code): DisputeResource
    {
        $sengketa = Dispute::with(['order', 'opener', 'decisions.decider', 'attachments'])
            ->where('code', $code)
            ->firstOrFail();

        $this->authorize('view', $sengketa);

        return new DisputeResource($sengketa);
    }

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
