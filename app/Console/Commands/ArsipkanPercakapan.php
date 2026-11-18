<?php

namespace App\Console\Commands;

use App\Models\Conversation;
use App\Models\Order;
use Illuminate\Console\Command;

/**
 * Percakapan tanpa pesan 60 hari dan tanpa order aktif diarsipkan.
 *
 * `ditutup` adalah penanda arsip, bukan kunci: pesan baru dari pihak mana pun
 * membukanya kembali otomatis. Percakapan yang punya order berjalan tidak
 * pernah diarsipkan — di situlah transaksinya tinggal.
 */
class ArsipkanPercakapan extends Command
{
    protected $signature = 'percakapan:arsipkan';

    protected $description = 'Arsipkan percakapan tanpa pesan 60 hari dan tanpa order aktif';

    public function handle(): int
    {
        $batas = now()->subDays(60);

        $jumlah = Conversation::where('status', Conversation::AKTIF)
            ->where(function ($q) use ($batas) {
                $q->where('last_message_at', '<', $batas)
                    ->orWhereNull('last_message_at');
            })
            ->whereDoesntHave('orders', function ($q) {
                $q->whereIn('status', Order::AKTIF);
            })
            ->update(['status' => Conversation::DITUTUP]);

        $this->info("{$jumlah} percakapan diarsipkan.");

        return self::SUCCESS;
    }
}
