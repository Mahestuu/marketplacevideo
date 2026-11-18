<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisputeResource;
use App\Models\Dispute;
use App\Models\Order;
use App\Services\MesinOrder;
use App\Services\PencatatAudit;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Keputusan admin atas sengketa.
 *
 * Keputusan memindahkan order ke ujungnya masing-masing: pelanggan menang →
 * order batal (tidak dihitung sebagai pendapatan editor); penyedia menang →
 * order selesai. Keputusan selalu menyebut alasan karena keputusan tanpa
 * alasan tidak bisa diperiksa ulang saat pihak yang kalah mengajukan banding.
 */
class SengketaAdminController extends Controller
{
    use AuthorizesRequests;

    public function putuskan(Request $request, string $code): DisputeResource
    {
        $this->authorize('aksesAdmin');

        $sengketa = Dispute::where('code', $code)->firstOrFail();

        abort_if(
            $sengketa->status === Dispute::DITUTUP,
            409,
            'Sengketa ini sudah diputuskan.',
        );

        $data = $request->validate([
            'decision' => ['required', 'in:pelanggan,penyedia,damai'],
            'note' => ['required', 'string', 'min:20', 'max:2000'],
        ], [
            'note.required' => 'Alasan keputusan wajib diisi.',
            'note.min' => 'Tulis alasan yang bisa diperiksa ulang (minimal 20 karakter).',
        ]);

        DB::transaction(function () use ($request, $sengketa, $data) {
            $terkunci = Dispute::whereKey($sengketa->getKey())->lockForUpdate()->firstOrFail();

            $terkunci->status = Dispute::DITUTUP;
            $terkunci->closed_at = now();
            $terkunci->save();

            $terkunci->decisions()->create([
                'decision' => $data['decision'],
                'decided_by' => $request->user()->id,
                'note' => $data['note'],
                'is_final' => true,
            ]);

            $order = $terkunci->order;

            if ($data['decision'] === 'pelanggan') {
                // Order yang dimenangkan pelanggan tidak dihitung sebagai
                // pendapatan editor — itu sebabnya ia batal, bukan selesai.
                app(MesinOrder::class)->pindah($order, Order::DIBATALKAN, $request->user(), 'sengketa dimenangkan pelanggan', true);
            } elseif ($data['decision'] === 'penyedia') {
                app(MesinOrder::class)->pindah($order, Order::SELESAI, $request->user(), 'sengketa dimenangkan penyedia', true);
            }
            // `damai`: order dibiarkan di statusnya dan beku-nya lepas karena
            // sengketa sudah ditutup. Kedua pihak sepakat menyelesaikan sendiri.

            app(PencatatAudit::class)->catat(
                'sengketa.diputuskan',
                $terkunci,
                ['order' => $order->code, 'keputusan' => $data['decision'], 'alasan' => $data['note']],
                $request,
            );
        });

        return new DisputeResource(
            $sengketa->fresh()->load(['order', 'opener', 'decisions.decider', 'attachments']),
        );
    }
}
