<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Foreign key orders.offer_id dipasang di sini, bukan di migrasi orders,
 * karena offers dibuat SESUDAH orders. Memaksa keduanya di satu migrasi
 * menghasilkan siklus referensi yang ditolak MySQL (errno 1824).
 *
 * Arah relasi tetap satu: orders.offer_id -> offers.id, dan kolomnya unik
 * sehingga satu penawaran hanya bisa melahirkan satu order.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->foreign('offer_id')->references('id')->on('offers')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['offer_id']);
        });
    }
};
