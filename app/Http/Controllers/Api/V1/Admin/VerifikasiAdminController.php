<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProviderCardResource;
use App\Models\AuditLog;
use App\Models\ProviderProfile;
use App\Services\PencatatAudit;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Keputusan verifikasi editor.
 *
 * Verifikasi bukan penghargaan, ia izin berkomitmen harga. Karena itu setiap
 * keputusan menulis baris audit: siapa memutuskan, kapan, dan apa alasannya.
 * Tanpa itu, editor yang ditolak tidak punya cara mengetahui apa yang perlu
 * diperbaiki, dan admin berikutnya tidak tahu siapa yang memutuskan apa.
 */
class VerifikasiAdminController extends Controller
{
    use AuthorizesRequests;

    public function setujui(Request $request, int $id): ProviderCardResource
    {
        $this->authorize('aksesAdmin');

        $profil = DB::transaction(function () use ($request, $id) {
            $profil = ProviderProfile::lockForUpdate()->where('user_id', $id)->firstOrFail();

            // Keputusan atas permohonan yang sudah diputus akan menghapus
            // alasan penolakan sebelumnya tanpa jejak. Untuk mengubah
            // keputusan, admin memakai jalur tersendiri yang tercatat.
            abort_if(
                $profil->verification_status === ProviderProfile::STATUS_DISETUJUI,
                409,
                'Profil ini sudah terverifikasi.',
            );

            $profil->verification_status = ProviderProfile::STATUS_DISETUJUI;
            $profil->verification_note = null;
            $profil->verified_at = now();
            $profil->verified_by = $request->user()->id;
            $profil->save();

            app(PencatatAudit::class)->catat(
                'verifikasi.disetujui',
                $profil,
                ['username' => $profil->username],
                $request,
            );

            return $profil;
        });

        return new ProviderCardResource($profil->load('user'));
    }

    public function tolak(Request $request, int $id): ProviderCardResource
    {
        $this->authorize('aksesAdmin');

        // Keadaan diperiksa sebelum isi formulir: menolak permohonan yang sudah
        // terverifikasi tidak menjadi sah hanya karena alasannya cukup panjang.
        $profil = ProviderProfile::where('user_id', $id)->firstOrFail();

        abort_if(
            $profil->verification_status === ProviderProfile::STATUS_DISETUJUI,
            409,
            'Profil ini sudah terverifikasi. Cabut verifikasi lewat penangguhan akun.',
        );

        $data = $request->validate([
            'note' => ['required', 'string', 'min:10', 'max:500'],
        ], [
            'note.required' => 'Alasan penolakan wajib diisi.',
            'note.min' => 'Tulis alasan yang bisa ditindaklanjuti editor (minimal 10 karakter).',
        ]);

        $profil = DB::transaction(function () use ($request, $id, $data) {
            $profil = ProviderProfile::lockForUpdate()->where('user_id', $id)->firstOrFail();

            abort_if(
                $profil->verification_status === ProviderProfile::STATUS_DISETUJUI,
                409,
                'Profil ini sudah terverifikasi. Cabut verifikasi lewat penangguhan akun.',
            );

            $profil->verification_status = ProviderProfile::STATUS_DITOLAK;
            $profil->verification_note = $data['note'];
            $profil->verified_at = null;
            $profil->verified_by = $request->user()->id;
            $profil->save();

            app(PencatatAudit::class)->catat(
                'verifikasi.ditolak',
                $profil,
                ['username' => $profil->username, 'alasan' => $data['note']],
                $request,
            );

            return $profil;
        });

        return new ProviderCardResource($profil->load('user'));
    }

    /** Riwayat keputusan atas satu profil, untuk panel admin. */
    public function riwayat(int $id)
    {
        $this->authorize('aksesAdmin');

        $profil = ProviderProfile::where('user_id', $id)->firstOrFail();

        return response()->json([
            'data' => AuditLog::where('target_type', ProviderProfile::class)
                ->where('target_id', $profil->id)
                ->with('actor')
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (AuditLog $a) => [
                    'id' => $a->id,
                    'action' => $a->action,
                    'actorName' => $a->actor?->name,
                    'meta' => $a->meta,
                    'createdAt' => $a->created_at?->toIso8601String(),
                ]),
        ]);
    }
}
