<?php

namespace App\Http\Controllers\Api\V1\Chat;

use App\Http\Controllers\Controller;
use App\Http\Requests\KirimPenawaranRequest;
use App\Http\Resources\OfferResource;
use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use App\Models\ProviderProfile;
use App\Services\MesinOrder;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Penawaran adalah komitmen harga satu pihak, bukan negosiasi dua arah —
 * kalau dua arah, angka final tidak punya pemilik (spec 10.2 l). Karena itu
 * hanya editor yang boleh membuatnya; customer menawar lewat pesan biasa dan
 * editor menjawab dengan penawaran resmi.
 */
class PenawaranController extends Controller
{
    use AuthorizesRequests;

    public function kirim(KirimPenawaranRequest $request, string $code): OfferResource
    {
        $percakapan = Conversation::where('code', $code)->firstOrFail();
        $this->authorize('kirimPenawaran', $percakapan);

        $data = $request->validated();

        $penawaran = DB::transaction(function () use ($percakapan, $request, $data) {
            $baru = $percakapan->offers()->create([
                'code' => self::kodePenawaran(),
                'service_id' => $data['serviceId'] ?? null,
                'created_by' => $request->user()->id,
                'brief' => $data['brief'] ?? null,
                'price' => $data['price'],
                'delivery_days' => $data['deliveryDays'],
                'revisions' => $data['revisions'],
                'revision_days' => $data['revisionDays'] ?? 1,
                'includes' => $data['includes'] ?? [],
                'note' => $data['note'] ?? null,
                'status' => Offer::TERKIRIM,
                'expires_at' => now()->addDays(7),
            ]);

            // Penawaran lama di percakapan yang sama tidak dihapus: rekam jejak
            // "customer memilih versi lain dari saya" berbeda dari "customer
            // menolak harga saya". `replaced_by_id` membuat rantainya terbaca.
            $percakapan->offers()
                ->where('id', '!=', $baru->id)
                ->where('status', Offer::TERKIRIM)
                ->update([
                    'status' => Offer::DIGANTIKAN,
                    'replaced_by_id' => $baru->id,
                ]);

            return $baru;
        });

        return new OfferResource($penawaran->load('creator'));
    }

    /**
     * Menerima penawaran membentuk order. Seluruh pemeriksaan dan pembentukan
     * berada dalam satu transaksi dengan baris penawaran terkunci — dua klik
     * "Terima" bersamaan tidak boleh menghasilkan dua order.
     */
    public function terima(Request $request, string $code): JsonResponse
    {
        $penawaran = Offer::where('code', $code)->firstOrFail();
        $percakapan = $penawaran->conversation;
        $this->authorize('terimaPenawaran', $penawaran);

        $hasil = DB::transaction(function () use ($penawaran, $percakapan, $request) {
            /** @var Offer $terkunci */
            $terkunci = Offer::whereKey($penawaran->getKey())->lockForUpdate()->firstOrFail();

            if ($terkunci->status !== Offer::TERKIRIM) {
                abort(409, 'Penawaran ini sudah tidak berlaku.');
            }

            if ($terkunci->expires_at->isPast()) {
                $terkunci->status = Offer::KEDALUWARSA;
                $terkunci->save();
                abort(409, 'Penawaran sudah kedaluwarsa.');
            }

            // Verifikasi diperiksa ulang di detik penerimaan, bukan hanya saat
            // mengirim: jeda antara keduanya bisa berhari-hari.
            $profil = ProviderProfile::where('user_id', $terkunci->created_by)->first();

            if ($profil === null || $profil->verification_status !== ProviderProfile::STATUS_DISETUJUI) {
                abort(409, 'Editor belum terverifikasi. Penawaran belum bisa diterima.');
            }

            $order = new Order([
                'code' => self::kodeOrder(),
                'customer_id' => $percakapan->customer_id,
                'provider_id' => $percakapan->provider_id,
                'service_id' => $terkunci->service_id,
                'offer_id' => $terkunci->id,
                'conversation_id' => $percakapan->id,
                'snapshot' => [
                    'title' => $terkunci->service?->title ?? 'Jasa video',
                    'price' => (int) $terkunci->price,
                    'deliveryDays' => $terkunci->delivery_days,
                    'revisions' => $terkunci->revisions,
                    'revisionDays' => $terkunci->revision_days,
                    'includes' => $terkunci->includes ?? [],
                    'note' => $terkunci->note,
                    'offerCode' => $terkunci->code,
                ],
                'price' => $terkunci->price,
                'amount_paid' => 0,
                'status' => Order::MENUNGGU_PEMBAYARAN,
                'revision_limit' => $terkunci->revisions,
                'revision_used' => 0,
            ]);

            // MesinOrder mencatat event pertama (dari null ke menunggu_pembayaran)
            // sekaligus mengisi payment_due_at. Menulis status langsung di sini
            // akan melewati event itu, dan order pertama setiap transaksi jadi
            // satu-satunya yang riwayatnya bolong.
            $order->save();

            app(MesinOrder::class)->pindah(
                $order,
                Order::MENUNGGU_PEMBAYARAN,
                $request->user(),
                'penawaran diterima',
            );

            $terkunci->status = Offer::DITERIMA;
            $terkunci->accepted_at = now();
            $terkunci->save();

            $percakapan->offers()
                ->where('id', '!=', $terkunci->id)
                ->where('status', Offer::TERKIRIM)
                ->update(['status' => Offer::DITUTUP]);

            return $order;
        });

        return response()->json(['orderCode' => $hasil->code], 201);
    }

    public function tolak(Request $request, string $code): OfferResource
    {
        $data = $request->validate(['reason' => ['nullable', 'string', 'max:300']]);

        $penawaran = Offer::where('code', $code)->firstOrFail();
        $this->authorize('terimaPenawaran', $penawaran);

        if ($penawaran->status !== Offer::TERKIRIM) {
            abort(409, 'Penawaran ini sudah tidak berlaku.');
        }

        $penawaran->status = Offer::DITOLAK;
        $penawaran->note = trim(($penawaran->note ?? '')."\n\nDitolak: ".($data['reason'] ?? 'tanpa alasan'));
        $penawaran->save();

        return new OfferResource($penawaran->load('creator'));
    }

    public static function kodePenawaran(): string
    {
        do {
            $kode = 'OF-'.strtoupper(bin2hex(random_bytes(3)));
        } while (Offer::where('code', $kode)->exists());

        return $kode;
    }

    public static function kodeOrder(): string
    {
        $abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

        do {
            $kode = '';
            for ($i = 0; $i < 4; $i++) {
                $kode .= $abjad[random_int(0, strlen($abjad) - 1)];
            }
        } while (Order::where('code', $kode)->exists());

        return $kode;
    }
}
