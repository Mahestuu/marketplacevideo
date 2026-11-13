<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * ditangguhkan SEMENTARA: sengketa tetap terbuka, order tetap beku.
 * Tiga keputusan lain menutup sengketa.
 */
class DisputeDecision extends Model
{
    use HasFactory;

    public const DIMENANGKAN_CUSTOMER = 'dimenangkan_customer';
    public const DIMENANGKAN_PENYEDIA = 'dimenangkan_penyedia';
    public const DAMAI = 'damai';
    public const DITANGGUHKAN = 'ditangguhkan';

    public $timestamps = false;

    protected $fillable = ['dispute_id', 'decision', 'decided_by', 'note', 'is_final', 'created_at'];

    protected function casts(): array
    {
        return ['is_final' => 'boolean', 'created_at' => 'datetime'];
    }

    public function dispute(): BelongsTo
    {
        return $this->belongsTo(Dispute::class);
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }

    public function menutupSengketa(): bool
    {
        return in_array($this->decision, [
            self::DIMENANGKAN_CUSTOMER, self::DIMENANGKAN_PENYEDIA, self::DAMAI,
        ], true);
    }
}
