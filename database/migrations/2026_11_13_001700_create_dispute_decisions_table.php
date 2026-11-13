<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Riwayat keputusan sengketa. ditangguhkan bersifat SEMENTARA — sengketa
 * tetap terbuka, order tetap beku, admin memutuskan ulang nanti.
 * Tiga keputusan lain (menang_pelanggan, menang_penyedia, damai) menutup.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dispute_decisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dispute_id')->constrained()->cascadeOnDelete();
            $table->string('decision', 30);
            $table->foreignId('decided_by')->constrained('users')->restrictOnDelete();
            $table->text('note');
            $table->boolean('is_final')->default(false);
            $table->timestamp('created_at')->useCurrent();

            $table->index(['dispute_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dispute_decisions');
    }
};
