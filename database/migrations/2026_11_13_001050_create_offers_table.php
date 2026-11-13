<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Penawaran terpisah dari messages karena punya status, kedaluwarsa, dan
 * akibat hukum. Menyatukannya ke chat membuat penerimaan harus ditafsirkan
 * dari teks — dan tafsir tidak bisa dipakai sebagai bukti.
 *
 * Tanpa kolom order_id: arah relasi hanya satu, dari orders.offer_id yang unik.
 * Dua arah akan membuat siklus foreign key yang tidak bisa dimigrasikan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->json('brief')->nullable();
            $table->decimal('price', 14, 2);
            $table->unsignedSmallInteger('delivery_days');
            $table->unsignedSmallInteger('revisions')->default(1);
            $table->unsignedSmallInteger('revision_days')->default(2);
            $table->json('includes')->nullable();
            $table->text('note')->nullable();
            $table->string('status', 20)->default('terkirim')->index();
            $table->timestamp('expires_at')->index();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();

            $table->index(['conversation_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
    }
};
