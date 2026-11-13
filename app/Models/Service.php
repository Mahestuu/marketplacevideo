<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Service extends Model
{
    use HasFactory, SoftDeletes;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_AKTIF = 'aktif';
    public const STATUS_DISEMBUNYIKAN = 'disembunyikan';

    protected $fillable = [
        'provider_id', 'category_id', 'title', 'slug', 'description',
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

    public function scopeAktif(Builder $q): Builder
    {
        return $q->where('status', self::STATUS_AKTIF);
    }
}
