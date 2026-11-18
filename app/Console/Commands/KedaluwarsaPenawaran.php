<?php

namespace App\Console\Commands;

use App\Models\Offer;
use Illuminate\Console\Command;

/**
 * Penawaran yang tidak dijawab 7 hari berhenti bisa diterima. Barisnya tidak
 * dihapus: riwayat harga yang pernah ditawarkan adalah bagian dari rekam jejak.
 */
class KedaluwarsaPenawaran extends Command
{
    protected $signature = 'penawaran:kedaluwarsa';

    protected $description = 'Tandai penawaran yang lewat 7 hari sebagai kedaluwarsa';

    public function handle(): int
    {
        $jumlah = Offer::where('status', Offer::TERKIRIM)
            ->where('expires_at', '<', now())
            ->update(['status' => Offer::KEDALUWARSA]);

        $this->info("{$jumlah} penawaran ditandai kedaluwarsa.");

        return self::SUCCESS;
    }
}
