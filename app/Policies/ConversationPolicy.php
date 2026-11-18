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

    /**
     * Hanya editor yang boleh berkomitmen harga, dan hanya bila ia terverifikasi.
     * Percakapan tetap boleh berjalan tanpa verifikasi — yang terkunci hanya
     * penawarannya. Ini yang membuat verifikasi terasa perlu tanpa mematikan
     * percakapan (spec 9.4).
     */
    public function kirimPenawaran(User $user, Conversation $conversation): bool
    {
        if ($conversation->provider_id !== $user->id) {
            return false;
        }

        $profil = $conversation->provider?->providerProfile;

        return $profil !== null
            && $profil->verification_status === \App\Models\ProviderProfile::STATUS_DISETUJUI;
    }

    /**
     * Yang boleh menerima hanya customer pemilik percakapan itu. Dicek di sini,
     * bukan di frontend — tombol bisa disembunyikan, permintaan tetap bisa
     * dikirim langsung.
     */
    public function terimaPenawaran(User $user, \App\Models\Offer $penawaran): bool
    {
        return $penawaran->conversation?->customer_id === $user->id;
    }
}
