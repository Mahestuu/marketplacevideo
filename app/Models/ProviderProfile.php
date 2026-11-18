<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProviderProfile extends Model
{
    use HasFactory;

    public const STATUS_BELUM = 'belum';
    public const STATUS_BELUM_DIAJUKAN = 'belum_diajukan';
    public const STATUS_MENUNGGU = 'menunggu';
    public const STATUS_DISETUJUI = 'disetujui';
    public const STATUS_DITOLAK = 'ditolak';

    protected $fillable = [
        'user_id', 'username', 'display_name', 'bio', 'cover_path', 'skills', 'city',
        'bank_name', 'bank_account', 'bank_holder',
        'verification_status', 'verification_note', 'verification_submitted_at', 'portfolio_url', 'verified_at', 'verified_by',
        'rating_avg', 'review_count', 'orders_done', 'disputes_lost',
    ];

    protected function casts(): array
    {
        return [
            'skills' => 'array',
            'verified_at' => 'datetime',
            'verification_submitted_at' => 'datetime',
            'rating_avg' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Karya menempel pada penyedia lewat users.id, bukan lewat provider_profiles.id. */
    public function portfolio(): HasMany
    {
        return $this->hasMany(PortfolioItem::class, 'provider_id', 'user_id');
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'provider_id', 'user_id');
    }

    /**
     * Editor tampil di katalog hanya bila sudah punya bukti: layanan aktif
     * atau karya. Profil kosong tidak mengotori daftar.
     */
    public function scopeTampil(Builder $q): Builder
    {
        return $q->where(fn ($w) => $w
            ->whereHas('services', fn ($s) => $s->where('status', Service::STATUS_AKTIF))
            ->orWhereHas('portfolio'));
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    /**
     * Order berjalan milik editor ini. Dipakai untuk mengunci rekening:
     * mengubah tujuan pembayaran di tengah order membuat bukti transfer
     * pelanggan menunjuk rekening yang tidak lagi ada.
     */
    public function punyaOrderAktif(): bool
    {
        return Order::where('provider_id', $this->user_id)
            ->whereNotIn('status', [Order::SELESAI, Order::DIBATALKAN])
            ->exists();
    }

    /** Nomor rekening disamarkan untuk tampilan; yang utuh hanya di berkas admin. */
    public function getBankAccountMaskedAttribute(): ?string
    {
        if (blank($this->bank_account)) {
            return null;
        }

        $panjang = strlen($this->bank_account);

        return str_repeat('•', max(0, $panjang - 4)).substr($this->bank_account, -4);
    }
}
