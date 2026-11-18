<?php

namespace App\Http\Controllers\Api\V1\Dispute;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisputeResource;
use App\Models\Dispute;
use App\Models\DisputeDecision;
use App\Models\Order;
use App\Services\PencatatAudit;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Membuka sengketa dan membalas di dalamnya.
 *
 * Sengketa membekukan order, bukan percakapan. Yang berhenti: transisi status,
 * penawaran baru, penerimaan penawaran. Yang tetap jalan: mengirim pesan —
 * justru di sana damai dinegosiasikan, dan catatan damai itu yang jadi bukti.
 */
class SengketaTulisController extends Controller
{
    use AuthorizesRequests;

    public function buka(Request $request, string $code): JsonResponse
    {
        $order = Order::where('code', $code)->firstOrFail();

        // Duplikat diperiksa sebelum izin: pesannya "sudah ada sengketa", bukan
        // "Anda tidak berhak" — orangnya berhak, keadaannya yang tidak lagi.
        if ($order->disputes()->whereIn('status', [Dispute::TERBUKA, Dispute::DIPERIKSA])->exists()) {
            abort(409, 'Order ini sudah punya sengketa yang sedang berjalan.');
        }

        $this->authorize('bukaSengketa', $order);

        $data = $request->validate([
            'category' => ['required', 'string', 'in:'.implode(',', Dispute::KATEGORI)],
            'body' => ['required', 'string', 'min:20', 'max:2000'],
            'attachments' => ['nullable', 'array', 'max:5'],
            'attachments.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'category.in' => 'Kategori sengketa tidak dikenal.',
            'body.min' => 'Jelaskan masalahnya minimal 20 karakter — admin memutuskan dari tulisan ini.',
        ]);

        $sengketa = DB::transaction(function () use ($request, $order, $data) {
            $sengketa = Dispute::create([
                'code' => self::kodeUnik(),
                'order_id' => $order->id,
                'opened_by' => $request->user()->id,
                'category' => $data['category'],
                'body' => $data['body'],
                'status' => Dispute::TERBUKA,
                'opened_at' => now(),
            ]);

            foreach ($request->file('attachments', []) as $berkas) {
                $jalur = $berkas->store('sengketa', 'privat');

                $sengketa->attachments()->create([
                    'uploaded_by' => $request->user()->id,
                    'file_path' => $jalur,
                    'file_name' => $berkas->getClientOriginalName(),
                ]);
            }

            app(PencatatAudit::class)->catat(
                'sengketa.dibuka',
                $sengketa,
                ['order' => $order->code, 'kategori' => $data['category']],
                $request,
            );

            return $sengketa;
        });

        return response()->json(
            ['data' => (new DisputeResource($sengketa->load(['order', 'opener', 'attachments'])))->resolve()],
            201,
        );
    }

    /**
     * Tanggapan pihak lain. Disimpan sebagai baris keputusan bertipe
     * `tanggapan` supaya seluruh percakapan sengketa terbaca dalam satu
     * urutan, bukan dua tabel yang harus digabung saat ditampilkan.
     */
    public function balas(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $sengketa = Dispute::where('code', $code)->firstOrFail();
        $this->authorize('balasSengketa', $sengketa);

        abort_if($sengketa->status === Dispute::DITUTUP, 409, 'Sengketa ini sudah ditutup.');

        $balasan = $sengketa->decisions()->create([
            'decision' => 'tanggapan',
            'decided_by' => $request->user()->id,
            'note' => $data['body'],
            'is_final' => false,
        ]);

        return response()->json(['data' => ['id' => $balasan->id, 'createdAt' => now()->toIso8601String()]], 201);
    }

    private static function kodeUnik(): string
    {
        do {
            $kode = 'SG-'.Str::upper(Str::random(6));
        } while (Dispute::where('code', $kode)->exists());

        return $kode;
    }
}
