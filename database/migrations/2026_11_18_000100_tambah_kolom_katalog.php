<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Kolom katalog untuk Gelombang 3.
 *
 * `format` memisahkan editor short video dari long video tanpa memecah pohon
 * kategori: kategori tetap menyatakan jenis konten, format disaring lewat tab.
 *
 * `video_path` dan `video_source` disiapkan sejak sekarang meski tahap ini
 * hanya memakai tautan — supaya unggahan 100 MB kelak tidak membongkar tabel.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('provider_profiles', function (Blueprint $t) {
            $t->string('username', 40)->nullable()->unique()->after('user_id');
            $t->string('cover_path', 255)->nullable()->after('bio');
        });

        Schema::table('services', function (Blueprint $t) {
            $t->string('format', 10)->default('keduanya')->after('category_id')->index();
        });

        Schema::table('portfolio_items', function (Blueprint $t) {
            $t->string('format', 10)->default('short')->after('category_id')->index();
            $t->unsignedSmallInteger('duration_seconds')->nullable()->after('format');
            $t->string('video_path', 255)->nullable()->after('video_url');
            $t->string('video_source', 10)->default('tautan')->after('video_path');
        });

        // Karya yang diunggah tidak punya tautan; karya bertautan tidak punya berkas.
        Schema::table('portfolio_items', function (Blueprint $t) {
            $t->string('video_url', 500)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('portfolio_items', function (Blueprint $t) {
            $t->dropColumn(['format', 'duration_seconds', 'video_path', 'video_source']);
        });

        Schema::table('services', function (Blueprint $t) {
            $t->dropColumn('format');
        });

        Schema::table('provider_profiles', function (Blueprint $t) {
            $t->dropColumn(['username', 'cover_path']);
        });
    }
};
