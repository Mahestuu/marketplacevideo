<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Alamat publik editor. Dibuat sekali dari nama tampilan, lalu tidak pernah
 * berubah — tautan profil dibagikan orang di luar situs (bio Instagram, CV,
 * kartu nama), dan tautan yang mati lebih buruk daripada alamat yang jelek.
 */
class Username
{
    /**
     * Bertabrakan dengan rute statis di bawah /penyedia, atau dengan halaman
     * publik lain. Router mencocokkan rute statis lebih dulu, jadi ini hanya
     * mencegah alamat yang membingungkan — bukan celah keamanan.
     */
    public const TERLARANG = [
        'dashboard', 'layanan', 'verifikasi', 'portofolio', 'pesan',
        'order', 'pengaturan', 'sengketa', 'admin', 'api', 'app',
        'masuk', 'daftar', 'kategori', 'penyedia', 'buka',
    ];

    /** Turunkan username dari nama tampilan, aman dan tidak pernah terlarang. */
    public static function dari(string $nama): string
    {
        $slug = Str::slug($nama);

        if ($slug === '') {
            $slug = 'editor';
        }

        $slug = mb_substr($slug, 0, 36);

        if (! in_array(mb_strtolower($slug), self::TERLARANG, true)) {
            return $slug;
        }

        // Kata terlarang tetap bisa dipakai sebagai dasar, asal diberi akhiran.
        return $slug.'-1';
    }

    /** Benar bila username ini bentrok dengan rute statis atau kata larangan. */
    public static function terlarang(string $username): bool
    {
        return in_array(mb_strtolower($username), self::TERLARANG, true);
    }
}
