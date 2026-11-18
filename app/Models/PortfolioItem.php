<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PortfolioItem extends Model
{
    use HasFactory;

    public const FORMAT_SHORT = 'short';
    public const FORMAT_LONG = 'long';

    public const SUMBER_TAUTAN = 'tautan';
    public const SUMBER_UNGGAHAN = 'unggahan';

    protected $fillable = [
        'provider_id', 'title', 'video_url', 'video_path', 'video_source',
        'cover_path', 'category_id', 'description', 'format',
        'duration_seconds', 'sort',
    ];

    protected function casts(): array
    {
        return ['duration_seconds' => 'integer'];
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
