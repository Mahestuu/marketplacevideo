<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    public const MENUNGGU_PEMBAYARAN = 'menunggu_pembayaran';
    public const MENUNGGU_KONFIRMASI = 'menunggu_konfirmasi';
    public const DIKERJAKAN = 'dikerjakan';
    public const REVISI = 'revisi';
    public const MENUNGGU_TINJAUAN = 'menunggu_tinjauan';
    public const SELESAI = 'selesai';
    public const DIBATALKAN = 'dibatalkan';

    /** Status yang dianggap masih berjalan — order terminal tidak muncul di daftar aktif. */
    public const AKTIF = [
        self::MENUNGGU_PEMBAYARAN,
        self::MENUNGGU_KONFIRMASI,
        self::DIKERJAKAN,
        self::REVISI,
        self::MENUNGGU_TINJAUAN,
    ];

    protected $fillable = [
        'code', 'customer_id', 'provider_id', 'service_id', 'offer_id',
        'conversation_id', 'parent_order_id', 'snapshot', 'price',
        'amount_paid', 'status', 'deadline_at', 'revision_limit',
        'revision_used', 'completed_at', 'payment_uploaded_at', 'escalated_at',
    ];

    protected function casts(): array
    {
        return [
            'snapshot' => 'array',
            'price' => 'decimal:2',
            'amount_paid' => 'decimal:2',
            'deadline_at' => 'datetime',
            'payment_uploaded_at' => 'datetime',
            'escalated_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function parentOrder(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_order_id');
    }

    public function childOrders(): HasMany
    {
        return $this->hasMany(self::class, 'parent_order_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(OrderEvent::class)->orderBy('created_at');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class)->orderBy('version');
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class);
    }

    public function escalations(): HasMany
    {
        return $this->hasMany(Escalation::class);
    }

    public function scopeAktif(Builder $q): Builder
    {
        return $q->whereIn('status', self::AKTIF);
    }

    /**
     * Total pembayaran yang sudah dikonfirmasi editor. Angka inilah yang
     * menentukan order boleh masuk dikerjakan, bukan nominal yang diunggah.
     */
    public function totalTerkonfirmasi(): int
    {
        return (int) $this->payments()->whereNotNull('confirmed_at')->sum('amount');
    }

    /** Sisa tagihan setelah pembayaran terkonfirmasi. Tidak pernah negatif. */
    public function sisaTagihan(): int
    {
        return max(0, (int) $this->price - $this->totalTerkonfirmasi());
    }

    /**
     * Order dibekukan bila ada sengketa yang belum diputus.
     *
     * Sengketa tidak menciptakan status order baru — ia menghentikan kemajuan.
     * Statusnya tetap, tapi tidak ada transisi yang diizinkan sampai admin
     * memutuskan (spec 10.2 n). Percakapan tetap terbuka: di sanalah damai
     * dinegosiasikan, dan catatan damai itu yang jadi bukti.
     */
    public function dibekukan(): bool
    {
        return $this->disputes()
            ->whereIn('status', [Dispute::TERBUKA, Dispute::DIPERIKSA])
            ->exists();
    }

    /** Terlambat = lewat tenggat dan masih dikerjakan. Tidak membatalkan apa pun. */
    public function scopeTerlambat(Builder $q): Builder
    {
        return $q->where('status', self::DIKERJAKAN)
            ->whereNotNull('deadline_at')
            ->where('deadline_at', '<', now());
    }

    public function getSisaHariAttribute(): ?int
    {
        if (! $this->deadline_at) {
            return null;
        }

        return (int) now()->startOfDay()->diffInDays($this->deadline_at->startOfDay(), false);
    }

    public function getTerlambatAttribute(): bool
    {
        return $this->status === self::DIKERJAKAN
            && $this->deadline_at !== null
            && $this->deadline_at->isPast();
    }
}
