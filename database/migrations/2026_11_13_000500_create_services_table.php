<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Layanan yang ditawarkan pembuat jasa. price_from adalah jangkar, bukan
 * harga mati — angka final lahir dari penawaran di percakapan.
 *
 * softDeletes: penyedia bisa menarik layanan tanpa menghapus riwayat order
 * yang merujuknya.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title', 120);
            $table->string('slug', 140)->unique();
            $table->text('description');
            $table->decimal('price_from', 14, 2);
            $table->char('currency', 3)->default('IDR');
            $table->unsignedSmallInteger('delivery_days')->default(3);
            $table->unsignedSmallInteger('revisions')->default(1);
            $table->json('includes')->nullable();
            $table->string('cover_path', 255)->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->unsignedInteger('views')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['provider_id', 'status']);
            $table->index(['category_id', 'status']);
            $table->index('price_from');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
