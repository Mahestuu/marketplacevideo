<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Satu pintu penulisan jejak audit.
 *
 * Setiap tindakan admin yang mengubah keadaan orang lain wajib meninggalkan
 * baris di sini: verifikasi, keputusan sengketa, penangguhan akun, perubahan
 * pengaturan. Tanpa satu pintu, cepat atau lambat ada jalur yang lupa, dan
 * keputusan yang tidak tercatat sama saja dengan keputusan yang tidak pernah
 * terjadi saat sengketa diperiksa ulang.
 */
class PencatatAudit
{
    public function catat(
        string $aksi,
        ?Model $sasaran = null,
        array $meta = [],
        ?Request $request = null,
    ): AuditLog {
        return AuditLog::create([
            'actor_id' => $request?->user()?->id,
            'action' => $aksi,
            'target_type' => $sasaran === null ? null : $sasaran::class,
            'target_id' => $sasaran?->getKey(),
            'meta' => $meta === [] ? null : $meta,
            'ip' => $request?->ip(),
            'created_at' => now(),
        ]);
    }
}
