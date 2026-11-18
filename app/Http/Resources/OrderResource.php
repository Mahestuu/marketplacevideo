<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $sayaId = $request->user()?->id;

        return [
            'id' => $this->id,
            'code' => $this->code,
            'status' => $this->status,
            'sisi' => $sayaId === $this->customer_id ? 'pelanggan' : 'penyedia',
            'title' => $this->snapshot['title'] ?? null,
            'price' => (int) $this->price,
            'amountPaid' => (int) $this->amount_paid,
            'currency' => 'IDR',
            'deadlineAt' => $this->deadline_at?->toIso8601String(),
            'sisaHari' => $this->sisa_hari,
            'terlambat' => $this->terlambat,
            'revisionLimit' => $this->revision_limit,
            'revisionUsed' => $this->revision_used,
            // Frontend memakai ini untuk menyembunyikan tombol yang pasti
            // ditolak: order yang sedang disengketakan tidak bergerak.
            'dibekukan' => $this->dibekukan(),
            'completedAt' => $this->completed_at?->toIso8601String(),
            'createdAt' => $this->created_at?->toIso8601String(),
            'snapshot' => $this->snapshot,
            'customer' => new UserResource($this->whenLoaded('customer')),
            'provider' => new UserResource($this->whenLoaded('provider')),
            'conversationCode' => $this->whenLoaded('conversation', fn () => $this->conversation?->code),
            'events' => OrderEventResource::collection($this->whenLoaded('events')),
            'deliveries' => DeliveryResource::collection($this->whenLoaded('deliveries')),
            'review' => new ReviewResource($this->whenLoaded('review')),
            'dispute' => new DisputeResource($this->whenLoaded('disputes', fn () => $this->disputes->first())),
        ];
    }
}
