<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Setiap penyerahan hasil menaikkan version. Revisi = version berikutnya. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('file_path', 255);
            $table->text('note')->nullable();
            $table->unsignedSmallInteger('version')->default(1);
            $table->timestamp('created_at')->useCurrent();

            $table->index(['order_id', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deliveries');
    }
};
