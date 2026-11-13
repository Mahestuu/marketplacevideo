<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Percakapan per PASANGAN orang, bukan per jasa atau per order.
 * UNIQUE(customer_id, provider_id) adalah aturan intinya: satu pasangan,
 * satu ruang bicara. Beberapa order bisa lahir dari percakapan yang sama.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->foreignId('customer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('provider_id')->constrained('users')->cascadeOnDelete();
            $table->string('status', 20)->default('aktif')->index();
            $table->timestamp('last_message_at')->nullable()->index();
            $table->timestamps();

            $table->unique(['customer_id', 'provider_id']);
            $table->index(['provider_id', 'last_message_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
