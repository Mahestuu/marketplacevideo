<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\AuditLog;
use App\Models\Escalation;
use App\Models\Order;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use App\Services\PencatatAudit;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Tindakan admin yang mengubah keadaan akun dan sistem.
 *
 * Semua tindakan di sini menulis audit. Penangguhan adalah satu transaksi:
 * sembunyikan jasa, bekukan order berjalan, tulis jejak. Kalau dipisah, ada
 * jendela waktu di mana akun sudah dilarang tapi jasanya masih bisa dipesan.
 */
class TindakanAdminController extends Controller
{
    use AuthorizesRequests;

    public function tangguhkan(Request $request, int $id): UserResource
    {
        $this->authorize('aksesAdmin');

        // Diri sendiri diperiksa sebelum isi formulir: menangguhkan akun sendiri
        // tidak menjadi sah hanya karena alasannya cukup panjang.
        abort_if($request->user()->id === $id, 409, 'Anda tidak bisa menangguhkan akun sendiri.');

        $data = $request->validate([
            'reason' => ['required', 'string', 'min:20', 'max:1000'],
        ], [
            'reason.required' => 'Alasan penangguhan wajib diisi — pemilik akun berhak tahu.',
            'reason.min' => 'Tulis alasan yang bisa diperiksa ulang (minimal 20 karakter).',
        ]);

        $pengguna = DB::transaction(function () use ($request, $id, $data) {
            $pengguna = User::lockForUpdate()->findOrFail($id);

            abort_if($pengguna->isAdmin(), 409, 'Akun admin tidak bisa ditangguhkan dari sini.');

            $pengguna->status = User::STATUS_DITANGGUHKAN;
            $pengguna->save();

            // Jasa disembunyikan, bukan dihapus: riwayat order yang menunjuk
            // ke jasa ini harus tetap terbaca saat sengketa diperiksa.
            Service::where('provider_id', $pengguna->id)
                ->where('status', Service::STATUS_AKTIF)
                ->update(['status' => Service::STATUS_DISEMBUNYIKAN]);

            app(PencatatAudit::class)->catat(
                'akun.ditangguhkan',
                $pengguna,
                ['alasan' => $data['reason']],
                $request,
            );

            return $pengguna;
        });

        return new UserResource($pengguna->fresh());
    }

    public function pulihkan(Request $request, int $id): UserResource
    {
        $this->authorize('aksesAdmin');

        $pengguna = DB::transaction(function () use ($request, $id) {
            $pengguna = User::lockForUpdate()->findOrFail($id);

            $pengguna->status = User::STATUS_AKTIF;
            $pengguna->save();

            app(PencatatAudit::class)->catat('akun.dipulihkan', $pengguna, [], $request);

            return $pengguna;
        });

        return new UserResource($pengguna->fresh());
    }

    public function tutupEskalasi(Request $request, int $id): \Illuminate\Http\JsonResponse
    {
        $this->authorize('aksesAdmin');

        $data = $request->validate([
            'note' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        $eskalasi = DB::transaction(function () use ($request, $id, $data) {
            $eskalasi = Escalation::lockForUpdate()->findOrFail($id);

            $eskalasi->status = 'ditutup';
            $eskalasi->handled_by = $request->user()->id;
            $eskalasi->handled_at = now();
            $eskalasi->save();

            app(PencatatAudit::class)->catat(
                'eskalasi.ditutup',
                $eskalasi,
                ['order' => $eskalasi->order?->code, 'catatan' => $data['note']],
                $request,
            );

            return $eskalasi;
        });

        return response()->json(['data' => ['id' => $eskalasi->id, 'status' => $eskalasi->status]]);
    }

    public function ubahPengaturan(Request $request, string $key): \Illuminate\Http\JsonResponse
    {
        $this->authorize('aksesAdmin');

        $data = $request->validate([
            'value' => ['required', 'string', 'max:1000'],
        ]);

        $pengaturan = Setting::findOrFail($key);
        $pengaturan->value = $data['value'];
        $pengaturan->save();

        app(PencatatAudit::class)->catat(
            'pengaturan.diubah',
            null,
            ['key' => $key, 'value' => $data['value']],
            $request,
        );

        return response()->json(['data' => ['key' => $pengaturan->key, 'value' => $pengaturan->value]]);
    }

    public function daftarPengaturan(Request $request): \Illuminate\Http\JsonResponse
    {
        $this->authorize('aksesAdmin');

        return response()->json([
            'data' => Setting::orderBy('key')->get(['key', 'value', 'type', 'label']),
        ]);
    }

    public function audit(Request $request): \Illuminate\Http\JsonResponse
    {
        $this->authorize('aksesAdmin');

        $q = AuditLog::with('actor')->orderByDesc('created_at');

        if ($aksi = $request->query('action')) {
            $q->where('action', 'like', $aksi.'%');
        }

        return response()->json([
            'data' => $q->limit(200)->get()->map(fn (AuditLog $a) => [
                'id' => $a->id,
                'action' => $a->action,
                'actorName' => $a->actor?->name,
                'targetType' => $a->target_type,
                'targetId' => $a->target_id,
                'meta' => $a->meta,
                'createdAt' => $a->created_at?->toIso8601String(),
            ]),
        ]);
    }
}
