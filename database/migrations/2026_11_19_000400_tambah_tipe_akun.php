<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * Niat akun dicatat saat mendaftar, bukan ditebak dari ada tidaknya profil jasa.
 *
 * `users.role` tetap hanya `user`/`admin`/`super_admin` — itu soal hak akses.
 * Yang membedakan pelanggan dari pembuat jasa adalah pilihan saat mendaftar.
 * Tanpa kolom ini, siapa pun yang punya akun bisa membuka jasa, dan dasbor
 * pelanggan dipenuhi ajakan menjadi editor.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // 'customer' atau 'provider'. Default customer: pendaftaran tanpa
            // pilihan eksplisit tidak boleh diam-diam membuka jalan jadi editor.
            $table->string('account_type', 20)->default('customer')->index()->after('role');
        });

        // Akun yang sudah punya profil jasa memang pembuat jasa — jangan
        // dicap pelanggan hanya karena kolomnya baru ada.
        DB::table('users')
            ->whereIn('id', DB::table('provider_profiles')->select('user_id'))
            ->update(['account_type' => 'provider']);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['account_type']);
            $table->dropColumn('account_type');
        });
    }
};
