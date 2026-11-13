<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Profil pembuat jasa. Keberadaan baris di sini yang membuat seseorang
 * bisa berjualan — bukan kolom role. Satu akun bisa membeli dan menjual.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('provider_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('display_name', 80);
            $table->text('bio')->nullable();
            $table->json('skills')->nullable();
            $table->string('city', 60)->nullable();
            $table->string('bank_name', 60)->nullable();
            $table->string('bank_account', 40)->nullable();
            $table->string('bank_holder', 80)->nullable();
            $table->string('verification_status', 20)->default('belum')->index();
            $table->text('verification_note')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('rating_avg', 3, 2)->default(0);
            $table->unsignedInteger('review_count')->default(0);
            $table->unsignedInteger('orders_done')->default(0);
            $table->unsignedInteger('disputes_lost')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('provider_profiles');
    }
};
