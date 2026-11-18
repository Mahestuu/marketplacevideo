<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kapan bukti bayar terakhir diunggah.
 *
 * Eskalasi pembayaran butuh patokan waktu yang tidak berubah saat order
 * disentuh hal lain. `updated_at` tidak bisa dipakai: satu pesan sistem atau
 * perubahan kecil akan mengulang hitungan 3×24 jam, dan bukti yang benar-benar
 * terlantar tidak pernah naik ke meja admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('payment_uploaded_at')->nullable()->after('deadline_at')->index();
            $table->timestamp('escalated_at')->nullable()->after('payment_uploaded_at');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['payment_uploaded_at', 'escalated_at']);
        });
    }
};
