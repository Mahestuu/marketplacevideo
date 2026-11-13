<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Satu order bisa punya beberapa pembayaran (cicilan, koreksi).
 * Bukti transfer berkas privat, hanya lewat rute ber-otorisasi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('method', 30)->default('transfer');
            $table->decimal('amount', 14, 2);
            $table->string('proof_path', 255)->nullable();
            $table->string('sender_name', 80)->nullable();
            $table->string('sender_bank', 60)->nullable();
            $table->timestamp('confirmed_at')->nullable()->index();
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['order_id', 'confirmed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
