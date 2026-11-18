<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Offer extends Model
{
    use HasFactory;

    public const TERKIRIM = 'terkirim';
    public const DIGANTIKAN = 'digantikan';
    public const DITERIMA = 'diterima';
    public const DITOLAK = 'ditolak';
    public const DITUTUP = 'ditutup';
    public const KEDALUWARSA = 'kedaluwarsa';

    protected $fillable = [
        'code', 'conversation_id', 'service_id', 'created_by', 'brief',
        'price', 'delivery_days', 'revisions', 'revision_days', 'includes',
        'note', 'status', 'expires_at', 'accepted_at', 'replaced_by_id',
    ];

    protected function casts(): array
    {
        return [
            'brief' => 'array',
            'includes' => 'array',
            'price' => 'decimal:2',
            'expires_at' => 'datetime',
            'accepted_at' => 'datetime',
        ];
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class);
    }

    /** Berlaku = masih terkirim dan belum lewat kedaluwarsa. */
    public function scopeBerlaku(Builder $q): Builder
    {
        return $q->where('status', self::TERKIRIM)->where('expires_at', '>', now());
    }

    public function getKedaluwarsaAttribute(): bool
    {
        return $this->expires_at->isPast();
    }
}
