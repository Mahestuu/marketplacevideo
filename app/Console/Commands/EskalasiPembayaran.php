<?php

namespace App\Console\Commands;

use App\Models\Escalation;
use App\Models\Order;
use Illuminate\Console\Command;

/**
 * Bukti bayar yang tidak dikonfirmasi 3×24 jam naik ke meja admin.
 *
 * Tanpa jalur ini, kasus paling umum di pasar tanpa escrow — uang sudah keluar,
 * editor diam — tidak punya jalan keluar selain membuka sengketa, dan sengketa
 * untuk pembayaran yang belum dikonfirmasi terasa berlebihan bagi pelanggan
 * yang hanya butuh editor menekan satu tombol.
 */
class EskalasiPembayaran extends Command
{
    protected $signature = 'order:eskalasi-pembayaran';

    protected $description = 'Naikkan order menunggu_konfirmasi yang lewat 3×24 jam ke antrean admin';

    public function handle(): int
    {
        $batas = now()->subDays(3);

        $terlantar = Order::where('status', Order::MENUNGGU_KONFIRMASI)
            ->whereNotNull('payment_uploaded_at')
            ->where('payment_uploaded_at', '<=', $batas)
            ->whereDoesntHave('escalations', fn ($q) => $q->where('status', 'terbuka'))
            ->get();

        foreach ($terlantar as $order) {
            Escalation::create([
                'order_id' => $order->id,
                'raised_by' => $order->customer_id,
                'reason' => 'Bukti pembayaran diunggah '.$order->payment_uploaded_at->diffForHumans()
                    .' dan belum dikonfirmasi editor.',
                'status' => 'terbuka',
            ]);

            $order->forceFill(['escalated_at' => now()])->save();
        }

        $this->info("Eskalasi dibuat: {$terlantar->count()}");

        return self::SUCCESS;
    }
}
