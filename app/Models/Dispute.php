<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Keberadaan baris di sini yang membekukan order — bukan kolom status di orders.
 * Satu sumber kebenaran. Sengketa membekukan order, bukan percakapan.
 */
class Dispute extends Model
{
    use HasFactory;

    public const TERBUKA = 'terbuka';
    public const DIPERIKSA = 'diperiksa';
    public const DITUTUP = 'ditutup';

    /** Nilai ini HARUS sama dengan DisputeCategory di frontend/src/types/dispute.ts. */
    public const KATEGORI = [
        'pembuat_jasa_hilang',
        'bukti_tidak_dikonfirmasi',
        'hasil_tidak_sesuai',
        'pekerjaan_berhenti',
        'tidak_pernah_diterima',
    ];

    protected $fillable = ['code', 'order_id', 'opened_by', 'category', 'body', 'status', 'opened_at', 'closed_at'];

    protected function casts(): array
    {
        return ['opened_at' => 'datetime', 'closed_at' => 'datetime'];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function opener(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by');
    }

    public function decisions(): HasMany
    {
        return $this->hasMany(DisputeDecision::class)->orderBy('created_at');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(DisputeAttachment::class);
    }

    public function scopeTerbuka(Builder $q): Builder
    {
        return $q->whereIn('status', [self::TERBUKA, self::DIPERIKSA]);
    }

    public function getKategoriLabelAttribute(): string
    {
        return match ($this->category) {
            'pembuat_jasa_hilang' => 'Pembuat jasa hilang',
            'bukti_tidak_dikonfirmasi' => 'Bukti tidak dikonfirmasi',
            'hasil_tidak_sesuai' => 'Hasil tidak sesuai',
            'pekerjaan_berhenti' => 'Pekerjaan berhenti',
            'tidak_pernah_diterima' => 'Tidak pernah diterima',
            default => 'Lainnya',
        };
    }
}
