<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Order adalah mesin status situs ini. snapshot menyimpan salinan isi
 * penawaran saat diterima — kalau layanan atau harga diubah belakangan,
 * order lama tidak ikut berubah dan tetap bisa diperiksa bertahun-tahun
 * kemudian.
 *
 * deadline_at dihitung dari KONFIRMASI PEMBAYARAN, bukan dari created_at.
 * amount_paid kolom turunan, di-update saat konfirmasi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->foreignId('customer_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('provider_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
            // Kolom saja; foreign key dipasang setelah tabel offers berdiri,
            // karena offers dibuat sesudah orders (offers merujuk conversation).
            $table->unsignedBigInteger('offer_id')->nullable()->unique();
            $table->foreignId('conversation_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('parent_order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->json('snapshot');
            $table->decimal('price', 14, 2);
            $table->decimal('amount_paid', 14, 2)->default(0);
            $table->string('status', 30)->default('menunggu_pembayaran')->index();
            $table->timestamp('deadline_at')->nullable()->index();
            $table->unsignedSmallInteger('revision_limit')->default(1);
            $table->unsignedSmallInteger('revision_used')->default(0);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['customer_id', 'status']);
            $table->index(['provider_id', 'status']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
