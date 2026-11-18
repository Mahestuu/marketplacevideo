<?php

namespace App\Services;

use App\Models\Offer;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Satu-satunya pintu perubahan status order.
 *
 * Kenapa service, bukan update langsung di controller: setiap perpindahan
 * status wajib meninggalkan baris di `order_events`. Kalau tiap controller
 * menulis sendiri, cepat atau lambat ada satu jalur yang lupa, dan sengketa
 * yang bergantung pada riwayat itu kehilangan bukti. Di sini event dan status
 * ditulis dalam transaksi database yang sama — keduanya ada atau tidak ada
 * sama sekali.
 */
class MesinOrder
{
    /**
     * Peta transisi. Mengikuti diagram alur spec 9.5 dan aturan 10.2 j.
     * `dibatalkan` sengaja tidak punya tujuan: terminal.
     */
    public const TRANSISI = [
        Order::MENUNGGU_PEMBAYARAN => [Order::MENUNGGU_KONFIRMASI, Order::DIBATALKAN],
        Order::MENUNGGU_KONFIRMASI => [Order::DIKERJAKAN, Order::MENUNGGU_PEMBAYARAN, Order::DIBATALKAN],
        Order::DIKERJAKAN => [Order::MENUNGGU_TINJAUAN],
        Order::REVISI => [Order::MENUNGGU_TINJAUAN],
        Order::MENUNGGU_TINJAUAN => [Order::SELESAI, Order::REVISI],
        // `selesai` hanya bisa dibuka lagi lewat sengketa dalam 7 hari.
        Order::SELESAI => [Order::MENUNGGU_TINJAUAN],
        Order::DIBATALKAN => [],
    ];

    /**
     * Boleh atau tidak, tanpa efek samping. Dipakai Policy dan UI.
     */
    public static function boleh(Order $order, string $ke): bool
    {
        $dari = $order->status;

        // Order yang baru dibentuk belum punya status; satu-satunya tujuan sah
        // adalah menunggu_pembayaran.
        if ($dari === null) {
            return $ke === Order::MENUNGGU_PEMBAYARAN;
        }

        return in_array($ke, self::TRANSISI[$dari] ?? [], true);
    }

    /**
     * Pindahkan status dan catat event dalam satu transaksi.
     *
     * @throws TransisiTidakSah
     */
    public function pindah(
        Order $order,
        string $ke,
        ?User $oleh = null,
        ?string $catatan = null,
        bool $putusan = false,
    ): Order {
        return DB::transaction(function () use ($order, $ke, $oleh, $catatan, $putusan) {
            /** @var Order $terkunci */
            $terkunci = Order::whereKey($order->getKey())->lockForUpdate()->firstOrFail();
            $dari = $terkunci->status;

            // Order baru dibuat langsung dengan status awalnya (kolomnya NOT NULL),
            // jadi transisi pertama tujuannya sama dengan status yang sudah ada.
            // Itu bukan "memindahkan ke tempat yang sama" — itu mencatat event
            // pertama, dan tanpanya riwayat setiap transaksi bolong di awal.
            $pertama = $dari === $ke && $terkunci->events()->doesntExist();

            // Order yang sedang disengketakan tidak bergerak. Yang dibekukan
            // adalah transisi, bukan percakapan — damai dinegosiasikan di chat.
            if (! $pertama && ! $putusan && $terkunci->dibekukan()) {
                throw TransisiTidakSah::dari($dari ?? 'baru', $ke);
            }

            // Putusan admin atas sengketa berhak menutup order ke ujung mana pun:
            // pelanggan menang → batal, penyedia menang → selesai. Peta transisi
            // biasa tidak memuat jalur itu karena jalur itu bukan keputusan
            // sehari-hari, ia putusan.
            if ($putusan) {
                if (! in_array($ke, [Order::DIBATALKAN, Order::SELESAI], true)) {
                    throw TransisiTidakSah::dari($dari ?? 'baru', $ke);
                }
            } elseif (! $pertama && ! self::boleh($terkunci, $ke)) {
                throw TransisiTidakSah::dari($dari ?? 'baru', $ke);
            }

            $terkunci->status = $ke;

            if ($ke === Order::SELESAI) {
                $terkunci->completed_at = now();
            }

            if ($ke === Order::MENUNGGU_PEMBAYARAN && $terkunci->payment_due_at === null) {
                $terkunci->payment_due_at = now()->addDays(3);
            }

            $terkunci->save();

            // Order selesai atau batal berarti percakapan tidak lagi menunggu
            // jawaban apa pun. Penawaran yang masih terbuka akan tampil dengan
            // tombol "Terima" di thread yang transaksinya sudah tuntas — dan
            // satu klik di sana membentuk order kedua dari kesepakatan yang
            // sama.
            if (in_array($ke, [Order::SELESAI, Order::DIBATALKAN], true)) {
                $terkunci->conversation?->offers()
                    ->where('status', Offer::TERKIRIM)
                    ->update(['status' => Offer::DITUTUP]);
            }

            $terkunci->events()->create([
                'from_status' => $pertama ? null : $dari,
                'to_status' => $ke,
                'actor_id' => $oleh?->id,
                'note' => $catatan,
                'created_at' => now(),
            ]);

            // Sinkronkan instance yang dipegang pemanggil supaya ia tidak
            // membaca status lama setelah transisi berhasil.
            $order->setRawAttributes($terkunci->getAttributes(), true);

            return $terkunci;
        });
    }
}
