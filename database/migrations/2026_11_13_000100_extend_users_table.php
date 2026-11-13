<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Memperluas tabel users bawaan Laravel dengan kolom domain:
 * role, google_id, avatar, status, phone.
 *
 * role sebagai string, bukan enum MySQL: enum sulit diubah dan Laravel
 * tidak memvalidasinya. Nilai sah: user, admin, super_admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('user')->after('password')->index();
            $table->string('google_id', 64)->nullable()->unique()->after('role');
            $table->string('avatar', 255)->nullable()->after('google_id');
            $table->string('phone', 24)->nullable()->after('avatar');
            $table->string('status', 20)->default('aktif')->after('phone')->index();
            $table->timestamp('last_seen_at')->nullable()->after('status');
        });

        // Akun yang masuk lewat Google saja tidak punya kata sandi.
        // Kolom bawaan Laravel NOT NULL, jadi dilonggarkan di sini.
        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropIndex(['status']);
            $table->dropUnique(['google_id']);
            $table->dropColumn(['role', 'google_id', 'avatar', 'phone', 'status', 'last_seen_at']);
        });
    }
};
