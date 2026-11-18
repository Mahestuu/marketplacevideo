<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Isi `username` untuk profil yang sudah ada. Tanpa ini, profil lama tidak
 * punya alamat publik dan halaman /penyedia/{username} tidak bisa dibuka.
 *
 * Tidak ada rollback: username permanen — tautan yang sudah dibagikan orang
 * di luar situs tidak boleh mati karena migrasi dibalik.
 */
return new class extends Migration
{
    public function up(): void
    {
        $terpakai = DB::table('provider_profiles')
            ->whereNotNull('username')
            ->pluck('username')
            ->map(fn ($u) => mb_strtolower($u))
            ->all();

        $baris = DB::table('provider_profiles')
            ->whereNull('username')
            ->orderBy('id')
            ->get(['id', 'display_name']);

        foreach ($baris as $p) {
            $dasar = \Illuminate\Support\Str::slug((string) $p->display_name) ?: 'editor';
            $dasar = mb_substr($dasar, 0, 36);
            $calon = $dasar;
            $n = 1;

            while (in_array(mb_strtolower($calon), $terpakai, true)) {
                $calon = $dasar.'-'.$n;
                $n++;
            }

            DB::table('provider_profiles')->where('id', $p->id)->update(['username' => $calon]);
            $terpakai[] = mb_strtolower($calon);
        }
    }

    public function down(): void
    {
        //
    }
};
