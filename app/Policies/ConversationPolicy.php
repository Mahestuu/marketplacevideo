<?php

namespace App\Policies;

use App\Models\Conversation;
use App\Models\User;

/**
 * Admin sengaja TIDAK boleh membaca percakapan. Percakapan adalah bukti untuk
 * dua pihak yang bertransaksi; membukanya untuk admin mengubah janji privasi
 * menjadi klaim kosong. Kalau sengketa perlu diperiksa, yang dibuka adalah
 * order dan lampiran sengketa, bukan obrolan pribadi.
 */
class ConversationPolicy
{
    public function view(User $user, Conversation $conversation): bool
    {
        return $conversation->customer_id === $user->id
            || $conversation->provider_id === $user->id;
    }

    public function kirim(User $user, Conversation $conversation): bool
    {
        // Status `ditutup` adalah penanda arsip, bukan kunci (spec 10.2 u).
        // Memeriksanya di sini akan membuat percakapan yang diarsipkan command
        // harian mati permanen — pesan pertama dari pihak mana pun harus
        // membukanya kembali. Yang menentukan hanya keanggotaan thread.
        return $this->view($user, $conversation);
    }
}
