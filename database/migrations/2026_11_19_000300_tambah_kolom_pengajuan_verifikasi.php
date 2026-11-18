<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Waktu pengajuan verifikasi dicatat terpisah dari `updated_at`.
 *
 * Tanpa kolom sendiri, admin tidak bisa membedakan editor yang baru mengajukan
 * dari editor yang profilnya diubah beberapa menit lalu — dan `updated_at`
 * ikut bergerak saat editor menyunting bio, yang membuat antrean verifikasi
 * terlihat seperti baru masuk padahal pengajuannya berhari-hari lalu.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('provider_profiles', function (Blueprint $table) {
            $table->timestamp('verification_submitted_at')->nullable()->after('verification_note');
            $table->string('portfolio_url', 190)->nullable()->after('verification_submitted_at');
            // Dokumen identitas. Disimpan di disk privat — KTP bukan foto publik.
            $table->string('ktp_path', 190)->nullable();
            $table->string('buku_rekening_path', 190)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('provider_profiles', function (Blueprint $table) {
            $table->dropColumn(['verification_submitted_at', 'portfolio_url', 'ktp_path', 'buku_rekening_path']);
        });
    }
};
