<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kolom pendukung percakapan dan transaksi.
 *
 * `last_message_preview` menyimpan 160 karakter pertama pesan terakhir supaya
 * daftar percakapan bisa tampil tanpa memuat seluruh isi thread.
 * `payment_due_at` adalah tenggat 3x24 jam yang dipakai penanda terlambat bayar.
 * `offers.replaced_by_id` membuat rantai penawaran bisa dibaca: versi mana
 * menggantikan versi mana.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->unsignedInteger('attachment_size')->nullable()->after('attachment_name');
        });

        Schema::table('conversations', function (Blueprint $table) {
            $table->string('last_message_preview', 160)->nullable()->after('last_message_at');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('payment_due_at')->nullable()->after('deadline_at');
        });

        Schema::table('offers', function (Blueprint $table) {
            $table->unsignedBigInteger('replaced_by_id')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('messages', fn (Blueprint $t) => $t->dropColumn('attachment_size'));
        Schema::table('conversations', fn (Blueprint $t) => $t->dropColumn('last_message_preview'));
        Schema::table('orders', fn (Blueprint $t) => $t->dropColumn('payment_due_at'));
        Schema::table('offers', fn (Blueprint $t) => $t->dropColumn('replaced_by_id'));
    }
};
