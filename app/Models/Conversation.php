<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Satu percakapan per pasangan orang. Status diturunkan dari isi percakapan,
 * bukan kolom yang ditulis tangan — supaya tidak ada dua sumber kebenaran.
 */
class Conversation extends Model
{
    use HasFactory;

    public const AKTIF = 'aktif';
    public const DITUTUP = 'ditutup';

    protected $fillable = ['code', 'customer_id', 'provider_id', 'status', 'last_message_at', 'last_message_preview'];

    protected function casts(): array
    {
        return ['last_message_at' => 'datetime'];
    }

    /**
     * Arsip bukan kunci. Pesan baru dari pihak mana pun membuka kembali thread,
     * jadi tidak ada percakapan yang mati permanen karena command arsip.
     */
    public function aktifkanKembali(): void
    {
        if ($this->status === self::DITUTUP) {
            $this->status = self::AKTIF;
        }
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->orderBy('created_at');
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class)->orderByDesc('created_at');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /** Pesan terakhir — dipakai daftar percakapan tanpa memuat seluruh riwayat. */
    public function lastMessage(): HasOne
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    public function scopeUntukPengguna(Builder $q, int $userId): Builder
    {
        return $q->where(fn ($w) => $w->where('customer_id', $userId)->orWhere('provider_id', $userId));
    }

    public function melibatkan(int $userId): bool
    {
        return $this->customer_id === $userId || $this->provider_id === $userId;
    }
}
