<?php

namespace App\Http\Controllers\Api\V1\Chat;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\OfferResource;
use App\Models\Conversation;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ChatController extends Controller
{
    public function conversations(Request $request): AnonymousResourceCollection
    {
        $saya = $request->user()->id;

        $data = Conversation::untukPengguna($saya)
            ->with(['customer', 'provider', 'lastMessage.sender'])
            ->orderByDesc('last_message_at')
            ->get();

        return ConversationResource::collection($data);
    }

    public function conversation(Request $request, string $code): ConversationResource
    {
        $cv = Conversation::where('code', $code)
            ->with(['customer.providerProfile', 'provider.providerProfile', 'messages.sender'])
            ->firstOrFail();

        $this->authorize('view', $cv);

        $cv->linimasa = app(\App\Services\LinimasaPercakapan::class)->untuk($cv);

        return new ConversationResource($cv);
    }

    public function offers(Request $request): AnonymousResourceCollection
    {
        $saya = $request->user()->id;

        $data = Offer::query()
            ->whereHas('conversation', fn ($q) => $q
                ->where('customer_id', $saya)
                ->orWhere('provider_id', $saya))
            ->with(['conversation', 'creator'])
            ->orderByDesc('created_at')
            ->get();

        return OfferResource::collection($data);
    }
}
