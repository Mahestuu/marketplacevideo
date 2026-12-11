<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

/*
 * SPA React dilayani Laravel. Rute yang memerlukan autentikasi dijaga dengan
 * middleware 'auth' di tingkat server, sehingga ketika pengguna sudah logout
 * dan mencoba mengakses URL seperti /dashboard secara langsung, mereka
 * langsung dialihkan ke /masuk oleh HTTP middleware tanpa kebocoran sesi.
 */

$halaman = function () {
    $berkas = public_path('app/index.html');

    if (! file_exists($berkas)) {
        return response()->view('app', [], 503);
    }

    return response(file_get_contents($berkas), 200, [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
        'Pragma' => 'no-cache',
    ]);
};

// Rute logout berbasis web: mengakhiri sesi web dan mengalihkan ke halaman masuk.
Route::match(['get', 'post'], '/logout', function (Request $request) {
    Auth::guard('web')->logout();

    if ($request->hasSession()) {
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    return redirect('/masuk');
})->name('logout');

// Rute publik tamu
Route::get('/', $halaman);
Route::get('/masuk', $halaman)->name('login');
Route::get('/daftar', $halaman)->name('register');

// Rute yang wajib login (dijaga oleh middleware auth)
Route::middleware('auth')->group(function () use ($halaman) {
    Route::get('/dashboard', $halaman);
    Route::get('/dashboard/{any}', $halaman)->where('any', '.*');

    Route::get('/admin', $halaman);
    Route::get('/admin/{any}', $halaman)->where('any', '.*');

    Route::get('/pesan', $halaman);
    Route::get('/pesan/{any}', $halaman)->where('any', '.*');

    Route::get('/order/{any}', $halaman)->where('any', '.*');

    /*
     * Hanya sub-rute DASBOR penyedia yang dikunci. `/penyedia/{username}` adalah
     * profil publik — halaman yang justru jadi pusat situs, dibuka calon
     * pelanggan yang belum punya akun. Mengunci seluruh awalan `/penyedia`
     * membuat setiap profil editor 302 ke halaman masuk, dan itu mematikan
     * katalognya.
     */
    foreach (['dashboard', 'layanan', 'portofolio', 'buka', 'verifikasi'] as $sub) {
        Route::get("/penyedia/{$sub}", $halaman);
        Route::get("/penyedia/{$sub}/{any}", $halaman)->where('any', '.*');
    }
});

// Profil editor publik. Didaftarkan SETELAH grup auth supaya nama sub-rute
// dasbor (dashboard, layanan, portofolio, buka, verifikasi) tidak tertangkap
// pola ini lebih dulu.
Route::get('/penyedia/{username}', $halaman)
    ->where('username', '^(?!dashboard$|layanan$|portofolio$|buka$|verifikasi$)[A-Za-z0-9_-]+$');

// Rute publik lainnya (katalog, profil, ketentuan, dll.)
Route::get('/{rute}', $halaman)
    ->where('rute', '^(?!api|app|sanctum|storage|build).*$');
