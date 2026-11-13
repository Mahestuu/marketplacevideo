<?php

use Illuminate\Support\Facades\Route;

/*
 * SPA React dilayani Laravel. Semua rute yang bukan /api dan bukan berkas
 * nyata dikembalikan ke satu halaman yang memuat bundel dari /app/.
 * Tanpa ini, membuka /dashboard langsung akan 404 — padahal rute itu milik
 * sisi klien, bukan milik server.
 *
 * Halaman diambil langsung dari hasil build (public/app/index.html), bukan
 * dari Blade: nama berkas aset ber-hash dan berubah tiap build, jadi menyalin
 * daftarnya ke template hanya menciptakan sumber kebenaran kedua yang basi.
 */

$halaman = function () {
    $berkas = public_path('app/index.html');

    if (! file_exists($berkas)) {
        return response()->view('app', [], 503);
    }

    return response(file_get_contents($berkas), 200, [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-store, max-age=0',
    ]);
};

Route::get('/', $halaman);

Route::get('/{rute}', $halaman)
    ->where('rute', '^(?!api|app|sanctum|storage|build).*$');
