<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;

class Service extends Model
{
    use HasFactory, SoftDeletes;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_AKTIF = 'aktif';
    public const STATUS_DISEMBUNYIKAN = 'disembunyikan';

    public const FORMAT_SHORT = 'short';
    public const FORMAT_LONG = 'long';
    public const FORMAT_KEDUANYA = 'keduanya';

    protected $fillable = [
        'provider_id', 'category_id', 'format', 'title', 'slug', 'description',
        'price_from', 'currency', 'delivery_days', 'revisions', 'includes',
        'cover_path', 'status', 'views',
    ];

    protected function casts(): array
    {
        return ['includes' => 'array', 'price_from' => 'decimal:2'];
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Portofolio menempel pada penyedia, bukan pada layanan: satu penyedia
     * memajang karya yang sama di semua layanannya.
     */
    public function portfolio(): HasManyThrough
    {
        return $this->hasManyThrough(
            PortfolioItem::class,
            User::class,
            'id',
            'provider_id',
            'provider_id',
            'id',
        )->orderBy('portfolio_items.sort');
    }

    public function scopeAktif(Builder $q): Builder
    {
        return $q->where('status', self::STATUS_AKTIF);
    }

    /**
     * Saringan tab format. Layanan "keduanya" ikut muncul di tab short
     * maupun long — itu sebabnya ia bukan sekadar nilai ketiga.
     */
    public function scopeFormat(Builder $q, ?string $format): Builder
    {
        if (blank($format)) {
            return $q;
        }

        return $q->whereIn('format', [$format, self::FORMAT_KEDUANYA]);
    }
}
