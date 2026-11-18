<?php

namespace App\Console\Commands;

use App\Models\Order;
use App\Services\MesinOrder;
use Illuminate\Console\Command;

/**
 * Customer yang malas menekan "selesai" tidak boleh membekukan angka
 * kepercayaan editor selamanya. Setelah 14 hari, order selesai otomatis —
 * dengan event bertanda sistem, bukan perubahan senyap.
 */
class SelesaikanOrderTerlantar extends Command
{
    protected $signature = 'order:selesaikan-terlantar';

    protected $description = 'Selesaikan order yang 14 hari tertahan di menunggu tinjauan';

    public function handle(MesinOrder $mesin): int
    {
        $jumlah = 0;

        Order::where('status', Order::MENUNGGU_TINJAUAN)
            ->where('updated_at', '<', now()->subDays(14))
            ->chunkById(100, function ($daftar) use ($mesin, &$jumlah) {
                foreach ($daftar as $order) {
                    $mesin->pindah($order, Order::SELESAI, null, 'selesai otomatis');
                    $jumlah++;
                }
            });

        $this->info("{$jumlah} order diselesaikan otomatis.");

        return self::SUCCESS;
    }
}
